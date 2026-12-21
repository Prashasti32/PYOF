'use strict';

const $ = s => document.querySelector(s);

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[c]));

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const fmt = d => {
  if (!d) return '';
  const [y, m, dd] = d.split('-');
  return `${+dd} ${MON[+m - 1]} ${y}`;
};

const daysAgo = d => Math.floor(
    (Date.now() - new Date(d + 'T00:00:00').getTime()) / 864e5
);

async function api(url, method = 'GET', body) {
  const r = await fetch(url, {
    method,
    credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined
  });

  const data = await r.json().catch(() => ({}));

  if (!r.ok) {
    const e = new Error(data.error || 'Something went wrong');
    e.status = r.status;
    throw e;
  }

  return data;
}

let tt;

function toast(m) {
  const t = $('#toast');
  t.textContent = m;
  t.classList.add('show');

  clearTimeout(tt);

  tt = setTimeout(() => {
    t.classList.remove('show');
  }, 2600);
}

async function safe(fn) {
  try {
    await fn();
  } catch (e) {
    if (e.status === 401) {
      S.user = null;
      go('auth');
    }

    toast(e.message);
  }
}

const S = {
  lang: 'en',
  meta: null,
  user: null,
  view: 'explore',
  tab: 'all',
  category: '',
  q: '',
  items: [],
  adminItems: [],
  reports: [],
  editing: null,
  authMode: 'login'
};



function localize(html) {
  return html;
}


// ---------- navigation ----------

function go(v) {
  S.view = v;
  render();
  window.scrollTo(0, 0);
}

function renderNav() {
  const b = (v, l) =>
      `<button class="${S.view === v ? 'on' : ''}" onclick="go('${v}')">${l}</button>`;

  $('#nav').innerHTML =
      (S.user
          ? b('explore', '🔍 Explore') +
          b('saved', '⭐ Saved') +
          b('profile', '👤 Profile') +
          (S.user.isAdmin ? b('admin', '🛠️ Admin') : '')
          : b('explore', '🔍 Explore') +
          b('auth', 'Login / Sign up'));

  $('#brand').onclick = e => {
    e.preventDefault();
    go('explore');
  };
}

function render() {
  renderNav();

  const m = $('#main');

  if (S.view === 'auth') return renderAuth(m);
  if (S.view === 'profile' && S.user) return renderProfile(m);
  if (S.view === 'admin' && S.user?.isAdmin) return renderAdmin(m);

  if (S.view === 'saved' && S.user) {
    S.tab = 'saved';
    return renderExplore(m);
  }

  if (S.view !== 'explore') S.view = 'explore';

  if (S.tab === 'saved') {
    S.tab = S.user ? 'mine' : 'all';
  }

  renderExplore(m);
}

// ---------- forms helpers ----------

const options = (obj, cur) =>
    Object.entries(obj)
        .map(([k, v]) =>
            `<option value="${esc(k)}" ${k === cur ? 'selected' : ''}>${esc(v)}</option>`
        )
        .join('');

const stateOpts = cur =>
    `<option value="">-- Select --</option>` +
    S.meta.states
        .map(s => `<option ${s === cur ? 'selected' : ''}>${esc(s)}</option>`)
        .join('');

const checks = (obj, name, cur = []) =>
    Object.entries(obj)
        .map(([k, v]) =>
            `<label class="chk">
        <input type="checkbox" name="${name}" value="${esc(k)}"
          ${cur.includes(k) ? 'checked' : ''}>
        ${esc(v)}
      </label>`
        )
        .join('');

function formData(form) {
  const o = {};

  new FormData(form).forEach((v, k) => {
    if (o[k] === undefined) {
      o[k] = v;
    } else {
      o[k] = [].concat(o[k], v);
    }
  });

  return o;
}

const asArr = v => v === undefined ? [] : [].concat(v);

// ---------- auth ----------

function renderAuth(m) {
  const login = S.authMode === 'login';

  m.innerHTML = localize(`
    <div class="card" style="max-width:480px;margin:1rem auto">
      <h2>${login ? 'Welcome back 👋' : 'Create your account'}</h2>

      <p class="muted">
        ${login
      ? 'Log in to see the best options for your profile.'
      : 'Complete your profile to see options matching your age, education and state.'}
      </p>

      <div class="tabs">
        <button class="chip ${login ? 'on' : ''}"
          onclick="S.authMode='login';render()">Login</button>

        <button class="chip ${login ? '' : 'on'}"
          onclick="S.authMode='signup';render()">Sign up</button>
      </div>

      <form onsubmit="submitAuth(event)">
        ${login ? '' : `
          <label>Name
            <input name="name" required maxlength="60">
          </label>
        `}

        <label>Preferred language
          <select name="language">
            <option value="en" selected>English</option>
            <option value="hi">हिन्दी</option>
          </select>
        </label>

        <label>User ID
          <input name="username" autocomplete="username" required
            ${login ? '' : 'placeholder="e.g. rahul_01"'}>
        </label>

        <label>Password
          <input name="password" type="password"
            autocomplete="${login ? 'current-password' : 'new-password'}"
            minlength="${login ? 1 : 6}" required>
        </label>

        ${login ? '' : `
          <div class="row2">
            <label>Age
              <input name="age" type="number" min="10" max="100" required>
            </label>

            <label>Education level
              <select name="education" required>
                ${options(S.meta.education)}
              </select>
            </label>
          </div>

          <label>State
            <select name="state" required>
              ${stateOpts('')}
            </select>
          </label>

          <label>Which devices do you have?</label>
          ${checks(S.meta.devices, 'devices')}
        `}

        <button class="btn full" type="submit">
          ${login ? 'Login' : 'Create account'}
        </button>

        <p class="err" id="authErr"></p>
      </form>
    </div>
  `);
}

async function submitAuth(e) {
  e.preventDefault();

  const d = formData(e.target);
  d.devices = asArr(d.devices);

  try {
    const r = await api(
        S.authMode === 'login' ? '/api/login' : '/api/signup',
        'POST',
        d
    );

    S.user = r.user;
    S.lang = r.user.language || 'en';

    localStorage.setItem('pyof-language', S.lang);

    S.tab = 'mine';

    go('explore');
    loadItems();
  } catch (err) {
    $('#authErr').textContent = err.message;
  }
}

async function logout() {
  await api('/api/logout', 'POST');

  S.user = null;
  S.tab = 'all';

  go('explore');
  loadItems();
}

// ---------- explore ----------

async function loadItems() {
  const p = new URLSearchParams();

  if (S.category) p.set('category', S.category);
  if (S.q) p.set('q', S.q);
  if (S.tab === 'mine') p.set('mine', '1');
  if (S.tab === 'saved') p.set('saved', '1');

  try {
    S.items = (await api('/api/opportunities?' + p)).items;
  } catch (e) {
    if (e.status === 401) {
      S.tab = 'all';
      return loadItems();
    }

    toast(e.message);
    S.items = [];
  }

  const l = $('#list');

  if (l) {
    l.innerHTML = localize(listHtml());
  }
}

function renderExplore(m) {
  const saved = S.view === 'saved';

  m.innerHTML = localize(`
    ${!S.user && !saved ? `
      <div class="card hero">
        <h1>PYOF: Pay Your Own Fee 🎓</h1>

        <p class="muted">
          <b>Earn to pay your own fees.</b>
          Scholarships, internships, user testing and freelancing —
          verified official links.
          <br>
          Sign up to see options based on your age, education and state.
        </p>

        <button class="btn"
          onclick="S.authMode='signup';go('auth')">
          Create a free account
        </button>
      </div>
    ` : ''}

    ${saved ? '<h2>⭐ Saved</h2>' : `
      <div class="tabs">
        <button class="chip ${S.tab === 'all' ? 'on' : ''}"
          onclick="setTab('all')">All</button>

        ${S.user ? `
          <button class="chip ${S.tab === 'mine' ? 'on' : ''}"
            onclick="setTab('mine')">✨ For me</button>
        ` : ''}
      </div>

      <div class="tabs">
        <button class="chip ${S.category ? '' : 'on'}"
          onclick="setCat('')">All</button>

        ${Object.entries(S.meta.categories)
      .map(([k, v]) =>
          `<button class="chip ${S.category === k ? 'on' : ''}"
              onclick="setCat('${k}')">${esc(v)}</button>`
      )
      .join('')}
      </div>

      <div class="srow" style="margin-bottom:1rem">
        <input id="q" placeholder="Search..."
          value="${esc(S.q)}"
          onkeydown="if(event.key==='Enter')doSearch()">

        <button class="btn sm" onclick="doSearch()">Search</button>
      </div>
    `}

    ${S.tab === 'mine' && S.user ? `
      <p class="muted">
        📍 ${esc(S.user.name)},
        ${esc(S.meta.education[S.user.education])},
        ${esc(S.user.state)} based on your profile
      </p>
    ` : ''}

    <div id="list"></div>
  `);

  loadItems();
}

const setTab = t => {
  S.tab = t;
  renderExplore($('#main'));
  renderNav();
};

const setCat = c => {
  S.category = c;
  renderExplore($('#main'));
};

const doSearch = () => {
  S.q = $('#q').value.trim();
  loadItems();
};

// ---------- opportunity cards ----------

function oppCard(o) {
  const stale = daysAgo(o.verified_on) > 90;
  const usefulCount = Number(o.useful_count || 0);
  const notUsefulCount = Number(o.not_useful_count || 0);
  const myVote = o.my_vote || null;

  return `
    <div class="card opp">
      <span class="tag cat">${esc(S.meta.categories[o.category])}</span>

      <h3>${esc(o.title)}</h3>

      ${o.description
      ? `<p class="row">${esc(o.description)}</p>`
      : ''}

      ${o.reward
      ? `<div class="row"><b>💰 What you get:</b> ${esc(o.reward)}</div>`
      : ''}

      ${o.eligibility
      ? `<div class="row"><b>✅ Who can apply:</b> ${esc(o.eligibility)}</div>`
      : ''}

      ${o.payout_method
      ? `<div class="row"><b>🏦 Payout:</b> ${esc(o.payout_method)}</div>`
      : ''}

      <div class="meta">
        ${stale
      ? `<span class="tag wn">
              ⚠️ Outdated information (${fmt(o.verified_on)}),
              open the link to verify
            </span>`
      : `<span class="tag ok">✅ Verified ${fmt(o.verified_on)}</span>`}

        ${o.deadline
      ? `<span class="tag wn">⏰ Deadline ${fmt(o.deadline)}</span>`
      : ''}

        ${o.states.length
      ? `<span class="tag">📍 ${esc(o.states.join(', '))}</span>`
      : '<span class="tag">🇮🇳 All India</span>'}

        ${o.education.length
      ? `<span class="tag">🎓 ${esc(
          o.education.map(e => S.meta.education[e]).join(', ')
      )}</span>`
      : ''}

        ${o.min_age || o.max_age
      ? `<span class="tag">Age ${o.min_age ?? ''}–${o.max_age ?? ''}</span>`
      : ''}

        ${o.devices.length
      ? `<span class="tag">📱 ${esc(
          o.devices.map(d => S.meta.devices[d]).join(', ')
      )}</span>`
      : ''}
      </div>

      <div class="acts">
        <a class="btn sm" href="${esc(o.link)}"
          target="_blank" rel="noopener noreferrer">
          Open official site ↗
        </a>

        <button class="btn sm ghost" onclick="toggleSave(${o.id})">
          ${o.saved ? '⭐ Saved' : '☆ Save'}
        </button>

        <button class="btn sm ghost" onclick="reportOpp(${o.id})">
          🚩 Report
        </button>
      </div>

      <div class="vote-box"
        style="border-top:1px solid var(--line);margin-top:1rem;padding-top:.8rem">

        <p class="muted" style="font-size:.88rem;margin:.2rem 0 .65rem">
          <b>${usefulCount}</b>
          ${usefulCount === 1
      ? 'user found this useful'
      : 'users found this useful'}

          ${notUsefulCount
      ? ` · ${notUsefulCount} not useful`
      : ''}
        </p>

        <div class="acts">
          <button class="btn sm ${myVote === 'useful' ? '' : 'ghost'}"
            onclick="voteOpp(${o.id}, true)">
            👍 Useful
          </button>

          <button class="btn sm ${myVote === 'not_useful' ? '' : 'ghost'}"
            onclick="voteOpp(${o.id}, false)">
            👎 Not Useful
          </button>
        </div>
      </div>
    </div>
  `;
}

const listHtml = () => S.items.length
    ? S.items.map(oppCard).join('')
    : `
    <div class="empty">
      No opportunities found
      <br>
      ${S.tab === 'mine'
        ? 'Check your profile details or switch to "All" tab.'
        : 'Try changing your filters.'}
    </div>
  `;

// ---------- voting ----------

function voteOpp(id, useful) {
  if (needLogin()) return;

  safe(async () => {
    const item = S.items.find(o => Number(o.id) === Number(id));

    if (!item) return;

    // Clicking the currently selected vote removes it.
    const nextVote =
        item.my_vote === (useful ? 'useful' : 'not_useful')
            ? null
            : useful;

    const result = await api(
        `/api/opportunities/${id}/vote`,
        'POST',
        { useful: nextVote }
    );

    item.my_vote = result.my_vote;
    item.useful_count = result.useful_count;
    item.not_useful_count = result.not_useful_count;

    const l = $('#list');

    if (l) {
      l.innerHTML = localize(listHtml());
    }
  });
}

function needLogin() {
  if (S.user) return false;

  toast('Please log in first');

  S.authMode = 'login';
  go('auth');

  return true;
}

function toggleSave(id) {
  if (needLogin()) return;

  safe(async () => {
    await api(`/api/opportunities/${id}/save`, 'POST');
    await loadItems();
  });
}

function reportOpp(id) {
  if (needLogin()) return;

  const reason = prompt(
      'What is the issue? (dead link / scam / incorrect information)'
  );

  if (!reason) return;

  safe(async () => {
    await api(
        `/api/opportunities/${id}/report`,
        'POST',
        { reason }
    );

    toast('Report submitted, thank you 🙏');
  });
}

// ---------- profile ----------

function renderProfile(m) {
  const u = S.user;

  m.innerHTML = localize(`
    <div class="card" style="max-width:520px;margin:0 auto 1rem">
      <h2>👤 My Profile</h2>

      <p class="muted">
        User ID: <b>${esc(u.username)}</b>.
        Isi ke hisaab se "For me" list banti hai.
      </p>

      <form onsubmit="saveProfile(event)">
        <label>Name
          <input name="name" value="${esc(u.name)}" required>
        </label>

        <label>Preferred language
          <select name="language">
            <option value="en" ${S.lang === 'en' ? 'selected' : ''}>English</option>
            <option value="hi" ${S.lang === 'hi' ? 'selected' : ''}>हिन्दी</option>
          </select>
        </label>

        <div class="row2">
          <label>Age
            <input name="age" type="number" min="10" max="100"
              value="${u.age ?? ''}" required>
          </label>

          <label>Education
            <select name="education">
              ${options(S.meta.education, u.education)}
            </select>
          </label>
        </div>

        <label>State
          <select name="state">
            ${stateOpts(u.state)}
          </select>
        </label>

        <label>Devices</label>
        ${checks(S.meta.devices, 'devices', u.devices)}

        <button class="btn full" type="submit">Save</button>
      </form>
    </div>

    <div style="max-width:520px;margin:0 auto">
      <button class="btn ghost full" onclick="logout()">Logout 👋</button>
    </div>
  `);
}

function saveProfile(e) {
  e.preventDefault();

  const d = formData(e.target);
  d.devices = asArr(d.devices);

  S.lang = d.language === 'hi' ? 'hi' : 'en';

  localStorage.setItem('pyof-language', S.lang);

  safe(async () => {
    S.user = (await api('/api/profile', 'PUT', d)).user;

    toast('Profile saved ✅');
    renderNav();
  });
}

// ---------- admin ----------

async function loadAdmin() {
  const [a, r] = await Promise.all([
    api('/api/admin/opportunities'),
    api('/api/admin/reports')
  ]);

  S.adminItems = a.items;
  S.reports = r.items;

  renderAdmin($('#main'));
}

function renderAdmin(m) {
  if (!S.adminLoaded) {
    S.adminLoaded = true;
    safe(loadAdmin);
  }

  const e = S.editing || {};

  m.innerHTML = localize(`
    <div class="card">
      <h2>🚩 Reports (${S.reports.length})</h2>

      ${S.reports.map(r => `
        <div class="arow">
          <div class="g">
            <b>${esc(r.title)}</b>
            <small>
              ${esc(r.reason)} · by ${esc(r.username || 'deleted user')}
            </small>
          </div>

          <a class="btn sm ghost" href="${esc(r.link)}"
            target="_blank" rel="noopener noreferrer">Open</a>

          <button class="btn sm" onclick="resolveReport(${r.id})">
            Resolved
          </button>
        </div>
      `).join('') || '<p class="muted">No open reports 🎉</p>'}
    </div>

    <div class="card">
      <h2>${e.id ? '✏️ Edit Entry' : '➕ New Entry'}</h2>

      <form id="oppForm" onsubmit="saveOpp(event)">
        <label>Title
          <input name="title" required maxlength="120"
            value="${esc(e.title)}">
        </label>

        <div class="row2">
          <label>Category
            <select name="category">
              ${options(S.meta.categories, e.category)}
            </select>
          </label>

          <label>Status
            <select name="status">
              ${options({
    active: 'Active (visible)',
    hidden: 'Hidden',
    dead: 'Dead link'
  }, e.status)}
            </select>
          </label>
        </div>

        <label>Official link
          <input name="link" type="url" required
            value="${esc(e.link)}" placeholder="https://...">
        </label>

        <label>Description
          <textarea name="description" rows="2">${esc(e.description)}</textarea>
        </label>

        <label>What you get (reward)
          <input name="reward" value="${esc(e.reward)}">
        </label>

        <label>Eligibility
          <input name="eligibility" value="${esc(e.eligibility)}">
        </label>

        <label>Payout method
          <input name="payout_method" value="${esc(e.payout_method)}">
        </label>

        <div class="row2">
          <label>Min age
            <input name="min_age" type="number" value="${e.min_age ?? ''}">
          </label>

          <label>Max age
            <input name="max_age" type="number" value="${e.max_age ?? ''}">
          </label>
        </div>

        <label>Education (Leave blank for all education levels)</label>
        ${checks(S.meta.education, 'education', e.education || [])}

        <label>Devices (Leave blank for all devices)</label>
        ${checks(S.meta.devices, 'devices', e.devices || [])}

        <label>States (Leave blank for All India; Ctrl/Cmd to select multiple)
          <select name="states" multiple size="6">
            ${S.meta.states.map(s =>
      `<option ${(e.states || []).includes(s) ? 'selected' : ''}>${esc(s)}</option>`
  ).join('')}
          </select>
        </label>

        <div class="row2">
          <label>Deadline (if applicable)
            <input name="deadline" type="date" value="${e.deadline || ''}">
          </label>

          <label>Verified On (Date)
            <input name="verified_on" type="date"
              value="${e.verified_on || new Date().toISOString().slice(0, 10)}">
          </label>
        </div>

        <button class="btn" type="submit">
          ${e.id ? 'Update' : 'Add Entry'}
        </button>

        ${e.id
      ? `<button class="btn ghost" type="button"
              onclick="S.editing=null;renderAdmin(document.getElementById('main'))">
              Cancel
            </button>`
      : ''}

        <p class="err" id="admErr"></p>
      </form>
    </div>

    <div class="card">
      <h2>📚 All Entries (${S.adminItems.length})</h2>

      ${S.adminItems.map(o => `
        <div class="arow">
          <div class="g">
            <b>${esc(o.title)}</b>
            <small>
              ${esc(S.meta.categories[o.category])} · ${esc(o.status)}
              · verified ${fmt(o.verified_on)}
              ${o.open_reports ? ` · 🚩 ${o.open_reports} report` : ''}
            </small>
          </div>

          <button class="btn sm ghost" onclick="editOpp(${o.id})">
            Edit
          </button>

          <button class="btn sm danger" onclick="delOpp(${o.id})">
            Delete
          </button>
        </div>
      `).join('') || '<p class="muted">No entries yet</p>'}
    </div>
  `);
}

function saveOpp(e) {
  e.preventDefault();

  const d = formData(e.target);

  ['education', 'devices', 'states'].forEach(k => {
    d[k] = asArr(d[k]);
  });

  const id = S.editing?.id;

  safe(async () => {
    try {
      await api(
          id
              ? '/api/admin/opportunities/' + id
              : '/api/admin/opportunities',
          id ? 'PUT' : 'POST',
          d
      );
    } catch (err) {
      $('#admErr').textContent = err.message;
      return;
    }

    S.editing = null;

    toast('Saved successfully ✅');

    await loadAdmin();
  });
}

const editOpp = id => {
  S.editing = S.adminItems.find(o => o.id === id);

  renderAdmin($('#main'));
  window.scrollTo(0, 0);
};

function delOpp(id) {
  if (confirm('Delete this entry?')) {
    safe(async () => {
      await api('/api/admin/opportunities/' + id, 'DELETE');
      await loadAdmin();
    });
  }
}

function resolveReport(id) {
  safe(async () => {
    await api(`/api/admin/reports/${id}/resolve`, 'POST');
    await loadAdmin();
  });
}

// ---------- boot ----------

(async () => {
  S.meta = await api('/api/meta');

  try {
    S.user = (await api('/api/me')).user;

    S.lang = S.user.language || S.lang;

    localStorage.setItem('pyof-language', S.lang);

    S.tab = 'mine';
  } catch {
    S.user = null;
  }

  render();
})();