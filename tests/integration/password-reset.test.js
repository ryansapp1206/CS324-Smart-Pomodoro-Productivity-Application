/* Integration tests for password reset by email (req 1.5, docs/PASSWORD_RESET.md).
   EmailJS is replaced by a stub (tests/helpers/emails.js), so no email is sent. */

import test, { beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../../src/config.js';
import { storage, STORAGE_KEYS } from '../../src/core/storage.js';
import * as backend from '../../src/data/local-backend.js';
import { captureEmails, codeFromEmail } from '../helpers/emails.js';

let emails;

beforeEach(async () => {
  for (const key of [STORAGE_KEYS.auth, STORAGE_KEYS.localStore, STORAGE_KEYS.legacyMockCloud, STORAGE_KEYS.passwordReset]) {
    await storage.remove(key);
  }
  emails = captureEmails();
  await backend.signUp('sam@example.com', 'password123', 'Sam');
  await backend.signOut();
});

afterEach(() => emails.restore());

/** Request a reset for Sam and return the code from the email that was sent. */
async function requestReset() {
  await backend.resetPassword('sam@example.com');
  return codeFromEmail(emails.sent.at(-1));
}

test('IT-07 a reset request emails one link with the template values, and saves only a hash of its code', async () => {
  const before = Date.now();
  const code = await requestReset();

  assert.equal(emails.sent.length, 1);
  const { url, body } = emails.sent[0];
  assert.equal(url, 'https://api.emailjs.com/api/v1.0/email/send');
  assert.equal(body.service_id, CONFIG.emailjs.serviceId);
  assert.equal(body.template_id, CONFIG.emailjs.templateId);
  assert.equal(body.user_id, CONFIG.emailjs.publicKey);
  assert.equal(body.template_params.to_email, 'sam@example.com');
  assert.equal(body.template_params.name, 'Sam');
  assert.equal(body.template_params.minutes, 30);
  assert.match(body.template_params.reset_link, /^https:\/\/.+\?reset=[0-9a-f]{64}$/);

  const saved = await storage.get(STORAGE_KEYS.passwordReset);
  assert.equal(saved.email, 'sam@example.com');
  assert.match(saved.codeHash, /^[0-9a-f]{64}$/);
  assert.notEqual(saved.codeHash, code); // the code itself is never saved
  assert.ok(!JSON.stringify(saved).includes(code));
  assert.ok(saved.expiresAt >= before + 30 * 60 * 1000 && saved.expiresAt <= Date.now() + 30 * 60 * 1000);
});

test('IT-08 the link sets a new password once: the old one stops working and a second use is refused', async () => {
  const code = await requestReset();
  assert.equal(await backend.checkResetCode(code), 'sam@example.com');

  await backend.confirmPasswordReset(code, 'new-password-456');
  await assert.rejects(backend.signIn('sam@example.com', 'password123'), { code: 'invalid-credentials' });
  assert.equal((await backend.signIn('sam@example.com', 'new-password-456')).displayName, 'Sam');

  assert.equal(await storage.get(STORAGE_KEYS.passwordReset), null);
  await assert.rejects(backend.checkResetCode(code), { code: 'invalid-reset-link' });
  await assert.rejects(backend.confirmPasswordReset(code, 'another-password-789'), { code: 'invalid-reset-link' });
  assert.equal((await backend.signIn('sam@example.com', 'new-password-456')).displayName, 'Sam'); // unchanged
});

test('IT-09 a link older than 30 minutes is refused and its saved code is deleted', async () => {
  const code = await requestReset();
  const saved = await storage.get(STORAGE_KEYS.passwordReset);
  await storage.set(STORAGE_KEYS.passwordReset, { ...saved, expiresAt: Date.now() - 1 });

  await assert.rejects(backend.checkResetCode(code), { code: 'invalid-reset-link' });
  assert.equal(await storage.get(STORAGE_KEYS.passwordReset), null);
  await assert.rejects(backend.signIn('sam@example.com', 'new-password-456'), { code: 'invalid-credentials' });
});

test('IT-10 a made-up, empty or wrong code is refused and does not use up the real link', async () => {
  const code = await requestReset();
  const wrong = code.replace(/^./, code[0] === 'a' ? 'b' : 'a');

  for (const bad of ['made-up-code', '', wrong, undefined, null]) {
    await assert.rejects(backend.checkResetCode(bad), { code: 'invalid-reset-link' });
    await assert.rejects(backend.confirmPasswordReset(bad, 'new-password-456'), { code: 'invalid-reset-link' });
  }
  assert.equal(await backend.checkResetCode(code), 'sam@example.com'); // still valid
  await assert.rejects(backend.signIn('sam@example.com', 'new-password-456'), { code: 'invalid-credentials' });
});

test('IT-11 an email with no account looks the same to the caller, sends nothing and saves nothing', async () => {
  await assert.doesNotReject(backend.resetPassword('nobody@example.com'));
  assert.equal(emails.sent.length, 0);
  assert.equal(await storage.get(STORAGE_KEYS.passwordReset), null);
});

test('IT-12 when the email can’t be sent the request fails with a network error and no link stays valid', async () => {
  for (const mode of ['offline', 'refused']) {
    emails.restore();
    emails = captureEmails(mode);
    await assert.rejects(backend.resetPassword('sam@example.com'), { code: 'network' });
    assert.equal(await storage.get(STORAGE_KEYS.passwordReset), null);
  }
  emails.restore();
  emails = captureEmails('ok'); // Retry works once the connection is back
  await assert.doesNotReject(backend.resetPassword('sam@example.com'));
  assert.equal(emails.sent.length, 1);
});

test('IT-13 a too-short new password keeps the link, and a newer request replaces the older link', async () => {
  const first = await requestReset();
  await assert.rejects(backend.confirmPasswordReset(first, 'short'), { code: 'weak-password' });
  assert.equal(await backend.checkResetCode(first), 'sam@example.com'); // not used up

  const second = await requestReset();
  assert.notEqual(first, second);
  await assert.rejects(backend.checkResetCode(first), { code: 'invalid-reset-link' });
  assert.equal(await backend.checkResetCode(second), 'sam@example.com');
});

test('IT-14 setting a new password with an email address instead of a link code no longer works', async () => {
  await assert.rejects(backend.confirmPasswordReset('sam@example.com', 'new-password-456'), { code: 'invalid-reset-link' });
  await requestReset(); // even with a request pending
  await assert.rejects(backend.confirmPasswordReset('sam@example.com', 'new-password-456'), { code: 'invalid-reset-link' });
  assert.equal((await backend.signIn('sam@example.com', 'password123')).displayName, 'Sam');
});
