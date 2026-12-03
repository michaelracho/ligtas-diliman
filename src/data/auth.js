// Registration, login and profile management.
// Passwords are never stored in plain text: they are salted and hashed with PBKDF2 (SHA-256)
// through the browser's Web Crypto API before they reach the User table.

import { db, getMeta, setMeta, useMeta, useTable, resetAll } from './db';

const enc = new TextEncoder();
const toB64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function derive(password, salt, iterations) {
  if (!globalThis.crypto?.subtle) throw new Error('insecure-context');
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256);
  return toB64(bits);
}

export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iterations = 150000;
  return `pbkdf2$${iterations}$${toB64(salt)}$${await derive(password, salt, iterations)}`;
}

async function verifyPassword(password, stored) {
  const [scheme, iter, salt, hash] = stored.split('$');
  if (scheme !== 'pbkdf2') return false;
  return (await derive(password, fromB64(salt), Number(iter))) === hash;
}

export const USER_TYPES = ['Student', 'Faculty', 'Staff'];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Philippine mobile numbers: 09XXXXXXXXX or +639XXXXXXXXX
const PHONE_RE = /^(09|\+639)\d{9}$/;

export function normalizePhone(value) {
  return value.replace(/[\s-]/g, '');
}

export function validateProfile({ fullname, email, contact, type }) {
  const errors = {};
  if (!fullname || fullname.trim().length < 2) errors.fullname = 'err.name';
  if (!EMAIL_RE.test(email || '')) errors.email = 'err.email';
  if (!PHONE_RE.test(normalizePhone(contact || ''))) errors.contact = 'err.phone';
  if (!USER_TYPES.includes(type)) errors.type = 'err.type';
  return errors;
}

const publicUser = (u) => {
  if (!u) return null;
  // eslint-disable-next-line no-unused-vars
  const { user_password, ...rest } = u;
  return rest;
};

export async function register({ fullname, email, password, contact, type }) {
  const errors = validateProfile({ fullname, email, contact, type });
  if (!password || password.length < 8) errors.password = 'err.password';
  if (Object.keys(errors).length) throw Object.assign(new Error('validation'), { fields: errors });
  const cleanEmail = email.trim().toLowerCase();
  if (db.all('users').some((u) => u.user_email === cleanEmail)) {
    throw Object.assign(new Error('validation'), { fields: { email: 'err.emailTaken' } });
  }
  const user = db.insert('users', {
    user_fullname: fullname.trim(),
    user_email: cleanEmail,
    user_password: await hashPassword(password),
    user_contactnumber: normalizePhone(contact),
    user_type: type,
  });
  setMeta('sessionUserId', user.user_id);
  return publicUser(user);
}

export async function login(email, password) {
  const user = db.all('users').find((u) => u.user_email === (email || '').trim().toLowerCase());
  const ok = user ? await verifyPassword(password || '', user.user_password) : false;
  if (!ok) throw Object.assign(new Error('bad-login'), { code: 'err.login' });
  setMeta('sessionUserId', user.user_id);
  return publicUser(user);
}

export function logout() {
  setMeta('sessionUserId', null);
}

// "Forgot password": this prototype has no email service, so identity is confirmed with the
// contact number that was registered with the account.
export async function resetPassword(email, contact, newPassword) {
  const user = db.all('users').find((u) => u.user_email === (email || '').trim().toLowerCase());
  if (!user || user.user_contactnumber !== normalizePhone(contact || '')) {
    throw Object.assign(new Error('no-match'), { code: 'err.resetMismatch' });
  }
  if (!newPassword || newPassword.length < 8) {
    throw Object.assign(new Error('validation'), { fields: { password: 'err.password' } });
  }
  db.update('users', user.user_id, { user_password: await hashPassword(newPassword) });
}

export function updateProfile(userId, { fullname, email, contact, type }) {
  const errors = validateProfile({ fullname, email, contact, type });
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!errors.email && db.all('users').some((u) => u.user_email === cleanEmail && u.user_id !== userId)) {
    errors.email = 'err.emailTaken';
  }
  if (Object.keys(errors).length) throw Object.assign(new Error('validation'), { fields: errors });
  return publicUser(
    db.update('users', userId, {
      user_fullname: fullname.trim(),
      user_email: cleanEmail,
      user_contactnumber: normalizePhone(contact),
      user_type: type,
    }),
  );
}

// Right to erasure (Data Privacy Act): removes the account and the reports it filed.
export function deleteAccount(userId) {
  db.all('incidents')
    .filter((i) => i.user_id === userId)
    .forEach((i) => {
      db.all('responses')
        .filter((r) => r.incident_id === i.incident_id)
        .forEach((r) => db.remove('responses', r.response_id));
      db.remove('incidents', i.incident_id);
    });
  db.remove('users', userId);
  setMeta('sessionUserId', null);
}

export function useCurrentUser() {
  const id = useMeta('sessionUserId', null);
  const users = useTable('users');
  return publicUser(users.find((u) => u.user_id === id));
}

export function getCurrentUserId() {
  return getMeta('sessionUserId', null);
}

export { resetAll };
