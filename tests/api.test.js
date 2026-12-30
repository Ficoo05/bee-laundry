const assert = require('assert');

process.env.SESSION_SECRET = 'test-secret-key-for-bee-laundry-self-check-32chars';

const { hashPassword, verifyPassword, setSessionCookie, readSessionToken } = require('../api/_lib/auth');
const { calcDeadline, normalizeWa } = require('../api/_lib/state');
const actionHandler = require('../api/action');

async function run() {
  // 1. Password hashing & verification
  const hash = hashPassword('password123');
  assert.strictEqual(verifyPassword('password123', hash), true, 'Valid password must verify');
  assert.strictEqual(verifyPassword('wrongpass', hash), false, 'Wrong password must fail');
  assert.strictEqual(verifyPassword('password123', 'plaintext'), false, 'Non-scrypt hash must fail');

  // 2. Signed session cookie round-trip & tamper detection
  const headers = {};
  const fakeRes = { setHeader: (k, v) => { headers[k] = v; } };
  setSessionCookie({ headers: {} }, fakeRes, { id: 2, role: 'kasir_manajerial' });
  const cookiePair = String(headers['Set-Cookie']).split(';')[0];
  const decoded = readSessionToken({ headers: { cookie: cookiePair } });
  assert.strictEqual(decoded.uid, 2);
  assert.strictEqual(decoded.role, 'kasir_manajerial');
  assert.strictEqual(readSessionToken({ headers: { cookie: cookiePair + 'tamper' } }), null, 'Tampered cookie must be rejected');

  // 3. SLA deadline skips Sunday & holidays (Sat 19 Dec 2026 08:00 WIB + 24h => Mon 21 Dec 2026 08:00 WIB)
  const sat0800Wib = '2026-12-19T01:00:00.000Z';
  const deadline = calcDeadline(sat0800Wib, 24, [{ tanggal: '2026-12-25' }]);
  assert.strictEqual(deadline, '2026-12-21T01:00:00.000Z', '24h Ekspres on Saturday must skip Sunday');

  // 4. WhatsApp normalization
  assert.strictEqual(normalizeWa('0812-3456-7890'), '6281234567890');
  assert.strictEqual(normalizeWa('+62 812 3456 7890'), '6281234567890');
  assert.strictEqual(normalizeWa('81234567890'), '6281234567890');

  // 5. Unauthenticated staff action must return 401
  let status = 0;
  let body = '';
  await actionHandler(
    { method: 'POST', headers: {}, body: { action: 'save_settings', payload: {} } },
    {
      set statusCode(s) { status = s; },
      setHeader() {},
      end(chunk) { body = chunk; }
    }
  );
  assert.strictEqual(status, 401, 'Unauthenticated staff action must be blocked with 401');
  assert.strictEqual(JSON.parse(body).ok, false);

  console.log('ALL SELF-CHECKS PASSED (5/5)');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
