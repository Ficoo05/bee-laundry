// Lightweight Supabase REST & Storage client (server-side only, uses service_role)

function getConfig() {
  const url = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || '';
  if (!url || !key) {
    throw new Error('SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di environment variables.');
  }
  return { url, key };
}

async function sbFetch(path, options = {}) {
  const { url, key } = getConfig();
  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    ...(options.headers || {})
  };
  const res = await fetch(`${url}${path}`, { ...options, headers });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const msg = (data && (data.message || data.error || data.hint)) || `Supabase error (${res.status})`;
    const err = new Error(msg);
    err.status = res.status;
    err.details = data;
    throw err;
  }
  return data;
}

function sbSelect(table, query = '') {
  const qs = query ? (query.startsWith('?') ? query : `?${query}`) : '';
  return sbFetch(`/rest/v1/${table}${qs}`, { method: 'GET' });
}

function sbInsert(table, rows, { upsert = false, onConflict = '' } = {}) {
  const prefer = ['return=representation'];
  if (upsert) prefer.push('resolution=merge-duplicates');
  const qs = onConflict ? `?on_conflict=${encodeURIComponent(onConflict)}` : '';
  return sbFetch(`/rest/v1/${table}${qs}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Prefer: prefer.join(',')
    },
    body: JSON.stringify(rows)
  });
}

function sbUpdate(table, matchQuery, patch) {
  const qs = matchQuery.startsWith('?') ? matchQuery : `?${matchQuery}`;
  return sbFetch(`/rest/v1/${table}${qs}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Prefer: 'return=representation'
    },
    body: JSON.stringify(patch)
  });
}

function sbDelete(table, matchQuery) {
  const qs = matchQuery.startsWith('?') ? matchQuery : `?${matchQuery}`;
  return sbFetch(`/rest/v1/${table}${qs}`, {
    method: 'DELETE',
    headers: { Prefer: 'return=representation' }
  });
}

async function sbUploadStorage(bucket, objectPath, buffer, contentType) {
  const { url, key } = getConfig();
  const safePath = objectPath.split('/').map(encodeURIComponent).join('/');
  const res = await fetch(`${url}/storage/v1/object/${encodeURIComponent(bucket)}/${safePath}`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': contentType,
      'x-upsert': 'true'
    },
    body: buffer
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Upload gagal (${res.status}): ${txt}`);
  }
  return `${bucket}/${objectPath}`;
}

module.exports = {
  sbSelect,
  sbInsert,
  sbUpdate,
  sbDelete,
  sbUploadStorage
};
