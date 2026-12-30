const { sbSelect } = require('./_lib/supabase');
const { verifyPassword, setSessionCookie, clearSessionCookie } = require('./_lib/auth');
const { loadState, sendJson, readJsonBody } = require('./_lib/state');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const body = await readJsonBody(req);
    const action = body.action;

    if (action === 'logout') {
      clearSessionCookie(req, res);
      // Clear cookie header on req so loadState returns public view
      req.headers.cookie = '';
      const state = await loadState(req);
      return sendJson(res, 200, { ok: true, state });
    }

    if (action === 'login') {
      const username = String(body.username || '').trim().toLowerCase();
      const password = String(body.password || '');
      if (!username || !password) {
        return sendJson(res, 400, { ok: false, error: 'Username dan password wajib diisi' });
      }
      const rows = await sbSelect(
        'users',
        `select=id,nama,username,password_hash,role,role_label,aktif&username=eq.${encodeURIComponent(username)}&limit=1`
      );
      const u = rows && rows[0];
      if (!u || !verifyPassword(password, u.password_hash)) {
        return sendJson(res, 401, { ok: false, error: 'Username atau password tidak cocok' });
      }
      if (!u.aktif) {
        return sendJson(res, 403, { ok: false, error: 'Akun ini sudah dinonaktifkan oleh Pemilik' });
      }
      setSessionCookie(req, res, u);
      const user = {
        id: Number(u.id),
        nama: u.nama,
        username: u.username,
        role: u.role,
        roleLabel: u.role_label,
        aktif: true
      };
      const state = await loadState(req, { includePrivate: true });
      state.sessionUser = user;
      return sendJson(res, 200, { ok: true, user, state });
    }

    if (action === 'quick_login') {
      if (process.env.ALLOW_DEMO_QUICK_LOGIN === 'false') {
        return sendJson(res, 403, { ok: false, error: 'Login cepat dinonaktifkan. Silakan masuk dengan password.' });
      }
      const username = String(body.username || '').trim().toLowerCase();
      const rows = await sbSelect(
        'users',
        `select=id,nama,username,role,role_label,aktif&username=eq.${encodeURIComponent(username)}&aktif=eq.true&limit=1`
      );
      const u = rows && rows[0];
      if (!u) {
        return sendJson(res, 404, { ok: false, error: 'Akun tidak ditemukan atau tidak aktif' });
      }
      setSessionCookie(req, res, u);
      const user = {
        id: Number(u.id),
        nama: u.nama,
        username: u.username,
        role: u.role,
        roleLabel: u.role_label,
        aktif: true
      };
      const state = await loadState(req, { includePrivate: true });
      state.sessionUser = user;
      return sendJson(res, 200, { ok: true, user, state });
    }

    return sendJson(res, 400, { ok: false, error: 'Aksi autentikasi tidak dikenal' });
  } catch (err) {
    console.error('[api/auth]', err);
    return sendJson(res, err.status || 500, {
      ok: false,
      error: err.message || 'Gagal memproses autentikasi'
    });
  }
};
