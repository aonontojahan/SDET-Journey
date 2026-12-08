import { request } from '@playwright/test';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Explicitly load .env from project root (utils is in project root, so .env is one level up)
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const GMAIL_MESSAGES_URL = 'https://gmail.googleapis.com/gmail/v1/users/me/messages';
const OTP_MAIL_TEXT = 'Your One-Time Password';

const POLL_INTERVAL_MS = 3_000;
const MAIL_TIMEOUT_MS = 120_000;

// Waits for an OTP mail received after loginTime and returns its snippet.
// loginTime is the Date.now() value taken just before the login click.
export async function readMail(loginTime: number): Promise<string> {
    const token = process.env.GMAIL_API_TOKEN;
    if (!token) {
        throw new Error('GMAIL_API_TOKEN is not set in .env');
    }

    const api = await request.newContext({
        extraHTTPHeaders: { Authorization: `Bearer ${token}` },
    });

    try {
        const deadline = Date.now() + MAIL_TIMEOUT_MS;

        while (Date.now() < deadline) {
            // Gmail lists the newest mail first
            const listResponse = await api.get(GMAIL_MESSAGES_URL, {
                params: { q: `"${OTP_MAIL_TEXT}"`, maxResults: 1 },
            });
            if (!listResponse.ok()) {
                throw new Error(`Gmail list request failed: ${listResponse.status()} ${await listResponse.text()}`);
            }

            const { messages } = await listResponse.json();
            if (messages?.length) {
                const mailResponse = await api.get(`${GMAIL_MESSAGES_URL}/${messages[0].id}`);
                if (!mailResponse.ok()) {
                    throw new Error(`Gmail read request failed: ${mailResponse.status()} ${await mailResponse.text()}`);
                }

                // internalDate is the time Gmail received the mail, in milliseconds
                const { snippet, internalDate } = await mailResponse.json();
                // A mail received before the login holds an old OTP, so keep waiting
                if (Number(internalDate) >= loginTime) {
                    return snippet;
                }
            }

            await new Promise(resolve => setTimeout(resolve, POLL_INTERVAL_MS));
        }

        throw new Error(`No new OTP mail arrived within ${MAIL_TIMEOUT_MS / 1000} seconds of login`);
    } finally {
        await api.dispose();
    }
}

// Returns only the 4-digit OTP from the mail received after loginTime
export async function extractOTP(loginTime: number): Promise<string> {
    const snippet = await readMail(loginTime);
    const otp = snippet.match(/\b\d{4}\b/)?.[0];
    if (!otp) {
        throw new Error(`No 4-digit OTP found in the mail snippet: ${snippet}`);
    }
    return otp;
}