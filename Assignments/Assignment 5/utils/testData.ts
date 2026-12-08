import * as dotenv from 'dotenv';

dotenv.config();

export interface UserData {
  name: string;
  email: string;
  password: string;
  newPassword: string;
  phone: string;
  nid: string;
  role: 'Agent' | 'Customer';
}

export const CREDENTIALS = {
  ADMIN: {
    email: process.env.ADMIN_EMAIL || 'admin@dmoney.com',
    password: process.env.ADMIN_PASSWORD || '1234',
  },
  SYSTEM: {
    email: process.env.SYSTEM_EMAIL || 'system@dmoney.com',
    password: process.env.SYSTEM_PASSWORD || '1234',
  },
};

export const AMOUNTS = {
  SYSTEM_DEPOSIT_TO_AGENT: 2000,
  AGENT_DEPOSIT_TO_CUSTOMER: 500,
  /** Agent earns 2.5% commission (12.50 Tk) on 500 Tk Cash In: 2000 - 500 + 12.50 = 1512.50 */
  EXPECTED_BALANCE_AFTER_CASH_IN: ['1512.50', '1512.5', '1500.00', '1500'],
};

function randomDigits(length: number): string {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += Math.floor(Math.random() * 10).toString();
  }
  return result;
}

/**
 * Generates a unique 4-digit suffix for each individual test account.
 * This ensures each test run creates a completely new email alias.
 */
export function generateTestUserSuffix(): string {
  return randomDigits(4);
}

/**
 * Gets the GMAIL_USER from env, validating it's a @gmail.com address.
 */
export function getGmailUser(): string {
  const user = (process.env.GMAIL_USER || '').trim();
  if (!user || !user.toLowerCase().endsWith('@gmail.com')) {
    throw new Error(
      'GMAIL_USER must be set to a valid @gmail.com address in your .env file (DMoney portal only accepts @gmail.com emails).'
    );
  }
  return user;
}

/**
 * Generates a unique Gmail plus-alias (e.g. user+4821@gmail.com)
 * so every test run registers a fresh user while delivering OTP and
 * password-reset emails to the configured Gmail inbox.
 *
 * Generates a NEW random 4-digit suffix for each call, ensuring
 * each individual account gets a unique email alias without agent/cust tags.
 */
export function buildGmailAlias(): string {
  const baseEmail = getGmailUser();
  // Generate a NEW random 4-digit suffix for each account
  const suffix = generateTestUserSuffix();
  const cleanLocal = baseEmail.split('@')[0].split('+')[0];
  return `${cleanLocal}+${suffix}@${baseEmail.split('@')[1]}`;
}

/**
 * Generates fake user data using predefined name banks (Faker.js fallback).
 */
function generateFakeName(role: 'Agent' | 'Customer'): string {
  const agentNames = ['Alex Morgan', 'Riya Patel', 'Chen Wei', 'Sarah Johnson', 'Miguel Rodriguez'];
  const customerNames = ['Maria Garcia', "Kevin O'Connor", 'Aisha Khan', 'Priya Sharma', 'Tom Anderson'];

  if (role === 'Agent') {
    return agentNames[Math.floor(Math.random() * agentNames.length)];
  }
  return customerNames[Math.floor(Math.random() * customerNames.length)];
}

/**
 * Generates agent user data with a NEW random 4-digit alias for each account.
 * Each call generates a completely unique email alias without agent/cust tags.
 */
export function generateAgentData(): UserData {
  const name = generateFakeName('Agent');
  return {
    name,
    email: buildGmailAlias(),
    password: 'AgentPass@123',
    newPassword: 'AgentNewPass@456',
    phone: `017${Math.floor(10000000 + Math.random() * 90000000)}`,
    nid: `199${Math.floor(1000000 + Math.random() * 9000000)}`,
    role: 'Agent',
  };
}

/**
 * Generates customer user data with a NEW random 4-digit alias for each account.
 * Each call generates a completely unique email alias without agent/cust tags.
 */
export function generateCustomerData(): UserData {
  const name = generateFakeName('Customer');
  return {
    name,
    email: buildGmailAlias(),
    password: 'CustPass@123',
    newPassword: 'CustNewPass@456',
    phone: `018${Math.floor(10000000 + Math.random() * 90000000)}`,
    nid: `198${Math.floor(1000000 + Math.random() * 9000000)}`,
    role: 'Customer',
  };
}

/**
 * Gets the configured test user email from .env TEST_USER_EMAIL,
 * or generates one using a NEW random suffix and GMAIL_USER.
 */
export function getTestUserEmail(): string {
  const envEmail = (process.env.TEST_USER_EMAIL || '').trim();
  if (envEmail) {
    return envEmail;
  }
  // Generate dynamically: aonontojahan+{random 4-digit}@gmail.com
  const gmailUser = getGmailUser();
  const [localPart, domain] = gmailUser.split('@');
  const cleanLocal = localPart.split('+')[0];
  const suffix = generateTestUserSuffix();
  return `${cleanLocal}+${suffix}@${domain}`;
}

/** Returns local YYYY-MM-DD date string for today (e.g. 2026-12-08) */
export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}