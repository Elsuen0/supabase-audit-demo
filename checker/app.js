const form = document.getElementById('form');
const results = document.getElementById('results');

function row(table, label, cls, detail) {
  const el = document.createElement('div');
  el.className = 'row';
  const left = document.createElement('span');
  left.textContent = table;
  const right = document.createElement('span');
  right.className = 'tag ' + cls;
  right.textContent = label;
  right.title = detail;
  el.append(left, right);
  return el;
}

async function checkTable(base, key, table) {
  const url = base.replace(/\/+$/, '') + '/rest/v1/' + encodeURIComponent(table) + '?select=*&limit=1';
  try {
    const res = await fetch(url, { headers: { apikey: key, Authorization: 'Bearer ' + key } });
    if (res.status === 200) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) return ['READABLE by anyone', 'bad', 'A logged-out request returned data.'];
      return ['No rows visible', 'warn', 'Empty table, or RLS hides rows. Test again with data in the table.'];
    }
    if (res.status === 401 || res.status === 403) return ['Blocked', 'ok', 'HTTP ' + res.status];
    if (res.status === 404) return ['Not exposed / not found', 'ok', 'HTTP 404'];
    return ['Unexpected response', 'warn', 'HTTP ' + res.status];
  } catch (e) {
    return ['Request failed', 'warn', 'Check the URL and CORS settings.'];
  }
}

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const btn = form.querySelector('button');
  btn.disabled = true;
  results.replaceChildren();
  const base = document.getElementById('url').value.trim();
  const key = document.getElementById('key').value.trim();
  const tables = document.getElementById('tables').value.split(',').map(t => t.trim()).filter(Boolean);
  for (const t of tables) {
    const [label, cls, detail] = await checkTable(base, key, t);
    results.append(row(t, label, cls, detail));
  }
  btn.disabled = false;
});
