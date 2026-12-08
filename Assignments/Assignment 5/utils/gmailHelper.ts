import imaps from 'imap-simple';
import { simpleParser, ParsedMail } from 'mailparser';
import * as dotenv from 'dotenv';

dotenv.config();

function getImapConfig() {
  const user = (process.env.GMAIL_USER || '').trim();
  const password = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');

  if (!user || !password) {
    throw new Error(
      'Missing GMAIL_USER or GMAIL_APP_PASSWORD in .env. Please configure a Gmail account with an App Password for automated OTP and password reset retrieval.'
    );
  }

  return {
    imap: {
      user,
      password,
      host: process.env.IMAP_HOST || 'imap.gmail.com',
      port: Number(process.env.IMAP_PORT || 993),
      tls: true,
      authTimeout: 15000,
      tlsOptions: { rejectUnauthorized: false },
    },
  };
}

function getRecipientString(parsed: ParsedMail): string {
  const to = parsed.to;
  if (!to) return '';
  if (Array.isArray(to)) {
    return to.map((item) => item.text || '').join(' ').toLowerCase();
  }
  return (to.text || '').toLowerCase();
}

/**
 * Fetches the latest 4-digit OTP email sent by DMoney Portal after `afterTimestamp`.
 */
export async function fetchLatestOtpFromGmail(
  recipientEmail: string,
  afterTimestamp: number,
  timeoutMs = 60000
): Promise<string> {
  const config = getImapConfig();
  const targetEmail = recipientEmail.toLowerCase();
  const startTime = Date.now();

  console.log(`[Gmail IMAP] Waiting for 4-digit OTP email for ${targetEmail}...`);

  while (Date.now() - startTime < timeoutMs) {
    let connection: imaps.ImapSimple | null = null;
    try {
      connection = await imaps.connect(config);
      await connection.openBox('INBOX');

      // IMAP SINCE granularity is day-level, so filter precisely using parsed.date
      const sinceDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const messages = await connection.search([['SINCE', sinceDate.toISOString()]], {
        bodies: [''],
        markSeen: false,
      });

      // Iterate newest first
      for (let i = messages.length - 1; i >= Math.max(0, messages.length - 15); i--) {
        const msg = messages[i];
        const rawPart = msg.parts.find((p) => p.which === '');
        if (!rawPart) continue;

        const parsed = await simpleParser(rawPart.body);
        const msgTime = parsed.date ? parsed.date.getTime() : 0;
        // Allow 10s clock skew buffer
        if (msgTime < afterTimestamp - 10000) continue;

        const recipientText = getRecipientString(parsed);
        if (recipientText && !recipientText.includes(targetEmail)) continue;

        const subject = (parsed.subject || '').toLowerCase();
        const bodyText = `${parsed.text || ''} ${typeof parsed.html === 'string' ? parsed.html : ''}`;
        const plainBody = bodyText.replace(/<[^>]*>/g, ' ');

        // Ensure it looks like an OTP email (not a reset link email)
        if (/reset/i.test(subject) && !/otp|code|verify|login/i.test(subject)) continue;

        const otpMatch =
          plainBody.match(/(?:otp|code|verification)[^0-9]{0,25}\b(\d{4})\b/i) ||
          plainBody.match(/\b(\d{4})\b/);

        if (otpMatch && otpMatch[1]) {
          console.log(`[Gmail IMAP] Auto-detected OTP: ${otpMatch[1]}`);
          try {
            await connection.addFlags(msg.attributes.uid, '\\Seen');
          } catch {
            // non-fatal
          }
          await connection.end();
          return otpMatch[1];
        }
      }

      await connection.end();
    } catch (err) {
      if (connection) {
        try {
          await connection.end();
        } catch {
          // ignore close error
        }
      }
      console.warn('[Gmail IMAP] Retry after transient error:', (err as Error).message);
    }

    await new Promise((resolve) => setTimeout(resolve, 2500));
  }

  throw new Error(`OTP fetch timeout after ${timeoutMs}ms for ${targetEmail}`);
}

/**
 * Fetches the latest Password Reset URL sent by DMoney Portal after `afterTimestamp`.
 */
export async function fetchPasswordResetLinkFromGmail(
  recipientEmail: string,
  afterTimestamp: number,
  timeoutMs = 60000
): Promise<string> {
  const config = getImapConfig();
  const targetEmail = recipientEmail.toLowerCase();
  const startTime = Date.now();

  console.log(`[Gmail IMAP] Waiting for Password Reset email for ${targetEmail}...`);

  while (Date.now() - startTime < timeoutMs) {
    let connection: imaps.ImapSimple | null = null;
    try {
      connection = await imaps.connect(config);
      await connection.openBox('INBOX');

      const sinceDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const messages = await connection.search([['SINCE', sinceDate.toISOString()]], {
        bodies: [''],
        markSeen: false,
      });

      for (let i = messages.length - 1; i >= Math.max(0, messages.length - 15); i--) {
        const msg = messages[i];
        const rawPart = msg.parts.find((p) => p.which === '');
        if (!rawPart) continue;

        const parsed = await simpleParser(rawPart.body);
        const msgTime = parsed.date ? parsed.date.getTime() : 0;
        if (msgTime < afterTimestamp - 10000) continue;

        const recipientText = getRecipientString(parsed);
        if (recipientText && !recipientText.includes(targetEmail)) continue;

        const rawContent = `${parsed.text || ''} ${typeof parsed.html === 'string' ? parsed.html : ''}`;
        const linkMatch = rawContent.match(/https?:\/\/[^\s"'<>]+reset-password[^\s"'<>]*/i);

        if (linkMatch) {
          const cleanUrl = linkMatch[0]
            .replace(/&amp;/g, '&')
            .replace(/[\r\n\t]/g, '')
            .trim()
            .replace(/[.,;>)]+$/, '');
          console.log(`[Gmail IMAP] Auto-detected Reset URL: ${cleanUrl}`);
          try {
            await connection.addFlags(msg.attributes.uid, '\\Seen');
          } catch {
            // non-fatal
          }
          await connection.end();
          return cleanUrl;
        }
      }

      await connection.end();
    } catch (err) {
      if (connection) {
        try {
          await connection.end();
        } catch {
          // ignore
        }
      }
      console.warn('[Gmail IMAP] Retry after transient error:', (err as Error).message);
    }

    await new Promise((resolve) => setTimeout(resolve, 2500));
  }

  throw new Error(`Password reset link fetch timeout after ${timeoutMs}ms for ${targetEmail}`);
}
