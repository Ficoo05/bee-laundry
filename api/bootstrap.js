const { loadState, sendJson } = require('./_lib/state');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }
  try {
    const state = await loadState(req);
    return sendJson(res, 200, { ok: true, state });
  } catch (err) {
    console.error('[api/bootstrap]', err);
    return sendJson(res, err.status || 500, {
      ok: false,
      error: err.message || 'Gagal memuat data dari Supabase'
    });
  }
};
