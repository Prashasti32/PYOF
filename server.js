
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('./db');
const L = require('./lib');

const PROD = process.env.NODE_ENV === 'production';
const SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const ADMIN = (process.env.ADMIN_USERNAME || '').toLowerCase();

const app = express();
app.use(express.json({ limit: '50kb' }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

const wrap = fn => (req, res) => fn(req, res).catch(e => {
  console.error(e);
  res.status(500).json({ error: 'Server error' });
});

// ---------- auth helpers ----------
function setToken(res, id) {
  res.cookie('token', jwt.sign({ id }, SECRET, { expiresIn: '30d' }),
      { httpOnly: true, sameSite: 'lax', secure: PROD, maxAge: 30 * 864e5 });
}

function optAuth(req, res, next) {
  try {
    req.uid = jwt.verify(req.cookies.token, SECRET).id;
  } catch {
    req.uid = null;
  }
  next();
}

const auth = (req, res, next) => optAuth(req, res, () =>
    req.uid ? next() : res.status(401).json({ error: 'Please log in first' }));

const admin = (req, res, next) => auth(req, res, async () => {
  const u = (await pool.query('SELECT username FROM users WHERE id=$1', [req.uid])).rows[0];
  u && ADMIN && u.username === ADMIN
      ? next()
      : res.status(403).json({ error: 'Admin access only' });
});

const publicUser = u => ({
  id: u.id,
  username: u.username,
  name: u.name,
  age: u.age,
  education: u.education,
  state: u.state,
  devices: u.devices,
  language: u.language || 'en',
  isAdmin: !!ADMIN && u.username === ADMIN,
});

// simple brute-force limiter: 10 failed attempts / 15 min per IP+username
const fails = new Map();
const failKey = (req, u) => req.ip + '|' + u;

function tooMany(k) {
  const f = fails.get(k);
  return f && f.n >= 10 && Date.now() - f.t < 15 * 60000;
}

function addFail(k) {
  const f = fails.get(k);
  fails.set(k, f && Date.now() - f.t < 15 * 60000
      ? { n: f.n + 1, t: f.t }
      : { n: 1, t: Date.now() });
}

function readProfile(b) {
  const age = L.num(b.age);
  if (age !== null && (age < 10 || age > 100)) {
    return { error: 'Enter a valid age (10-100)' };
  }
  if (!L.EDUCATION[b.education]) {
    return { error: 'Select education level' };
  }
  if (!L.STATES.includes(b.state)) {
    return { error: 'Select state' };
  }

  return {
    value: {
      age,
      education: b.education,
      state: b.state,
      devices: L.pick(b.devices, Object.keys(L.DEVICES))
    }
  };
}

// ---------- meta ----------
app.get('/api/meta', (req, res) => res.json({
  categories: L.CATEGORIES,
  education: L.EDUCATION,
  devices: L.DEVICES,
  states: L.STATES,
}));

// ---------- signup / login ----------
app.post('/api/signup', wrap(async (req, res) => {
  const b = req.body;
  const username = String(b.username || '').trim().toLowerCase();
  const name = String(b.name || '').trim().slice(0, 60);

  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    return res.status(400).json({ error: 'User ID must be 3-20 characters (letters, numbers, _)' });
  }
  if (String(b.password || '').length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }
  if (!name) {
    return res.status(400).json({ error: 'Enter your name' });
  }

  const p = readProfile(b);
  if (p.error) return res.status(400).json({ error: p.error });

  const hash = await bcrypt.hash(String(b.password), 10);

  try {
    const r = await pool.query(
        `INSERT INTO users(username,password_hash,name,age,education,state,devices,language)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
        [username, hash, name, p.value.age, p.value.education,
          p.value.state, p.value.devices, b.language === 'hi' ? 'hi' : 'en']
    );

    setToken(res, r.rows[0].id);
    res.json({ user: publicUser(r.rows[0]) });
  } catch (e) {
    if (e.code === '23505') {
      return res.status(409).json({ error: 'This User ID already exists. Try another.' });
    }
    throw e;
  }
}));

app.post('/api/login', wrap(async (req, res) => {
  const username = String(req.body.username || '').trim().toLowerCase();
  const k = failKey(req, username);

  if (tooMany(k)) {
    return res.status(429).json({ error: 'Too many failed attempts. Try again after 15 minutes.' });
  }

  const u = (await pool.query('SELECT * FROM users WHERE username=$1', [username])).rows[0];

  if (!u || !(await bcrypt.compare(String(req.body.password || ''), u.password_hash))) {
    addFail(k);
    return res.status(401).json({ error: 'Incorrect User ID or password' });
  }

  fails.delete(k);
  setToken(res, u.id);
  res.json({ user: publicUser(u) });
}));

app.post('/api/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ ok: true });
});

app.get('/api/me', auth, wrap(async (req, res) => {
  const u = (await pool.query('SELECT * FROM users WHERE id=$1', [req.uid])).rows[0];
  u ? res.json({ user: publicUser(u) })
      : res.status(401).json({ error: 'Please log in first' });
}));

app.put('/api/profile', auth, wrap(async (req, res) => {
  const name = String(req.body.name || '').trim().slice(0, 60);
  const p = readProfile(req.body);

  if (!name) return res.status(400).json({ error: 'Enter your name' });
  if (p.error) return res.status(400).json({ error: p.error });

  const r = await pool.query(
      'UPDATE users SET name=$2,age=$3,education=$4,state=$5,devices=$6,language=$7 WHERE id=$1 RETURNING *',
      [req.uid, name, p.value.age, p.value.education, p.value.state,
        p.value.devices, req.body.language === 'hi' ? 'hi' : 'en']
  );

  res.json({ user: publicUser(r.rows[0]) });
}));

// ---------- opportunities ----------
app.get('/api/opportunities', optAuth, wrap(async (req, res) => {
  const p = [];
  const add = v => {
    p.push(v);
    return '$' + p.length;
  };

  const where = ["o.status='active'", '(o.deadline IS NULL OR o.deadline >= CURRENT_DATE)'];
  let order = 'o.verified_on DESC, o.id DESC';

  const me = req.uid
      ? (await pool.query('SELECT * FROM users WHERE id=$1', [req.uid])).rows[0]
      : null;

  const q = req.query;

  if (L.CATEGORIES[q.category]) {
    where.push('o.category=' + add(q.category));
  }

  if (q.q) {
    const s = add('%' + String(q.q).slice(0, 60) + '%');
    where.push(`(o.title ILIKE ${s} OR o.description ILIKE ${s})`);
  }

  if (q.mine === '1') {
    if (!me) return res.status(401).json({ error: 'Please log in for personalised opportunities' });

    if (me.age !== null) {
      const a = add(me.age);
      where.push(
          `(o.min_age IS NULL OR ${a}::int >= o.min_age)`,
          `(o.max_age IS NULL OR ${a}::int <= o.max_age)`
      );
    }

    where.push(`(cardinality(o.education)=0 OR ${add(me.education)}::text = ANY(o.education))`);
    where.push(`(cardinality(o.states)=0 OR ${add(me.state)}::text = ANY(o.states))`);

    if (me.devices.length) {
      where.push(`(cardinality(o.devices)=0 OR o.devices && ${add(me.devices)}::text[])`);
    }

    order = '(cardinality(o.states)>0) DESC, o.verified_on DESC, o.id DESC';
  }

  const saved = add(me ? me.id : 0);

  if (q.saved === '1') {
    if (!me) return res.status(401).json({ error: 'Please log in to view saved opportunities' });
    where.push(`EXISTS(SELECT 1 FROM bookmarks b WHERE b.opp_id=o.id AND b.user_id=${saved}::int)`);
  }

  const r = await pool.query(
      `SELECT o.*,
       EXISTS(
         SELECT 1 FROM bookmarks b
         WHERE b.opp_id=o.id AND b.user_id=${saved}::int
       ) AS saved,

       (SELECT COUNT(*)::int
        FROM opportunity_votes ov
        WHERE ov.opp_id=o.id AND ov.useful=true
       ) AS useful_count,

       (SELECT COUNT(*)::int
        FROM opportunity_votes ov
        WHERE ov.opp_id=o.id AND ov.useful=false
       ) AS not_useful_count,

       (SELECT CASE WHEN ov.useful THEN 'useful' ELSE 'not_useful' END
        FROM opportunity_votes ov
        WHERE ov.opp_id=o.id AND ov.user_id=${saved}::int
       ) AS my_vote

     FROM opportunities o
     WHERE ${where.join(' AND ')}
     ORDER BY ${order}
     LIMIT 200`,
      p
  );

  res.json({ items: r.rows });
}));

// ---------- save / unsave opportunity ----------
app.post('/api/opportunities/:id/save', auth, wrap(async (req, res) => {
  const oppId = Number(req.params.id);

  if (!Number.isSafeInteger(oppId) || oppId <= 0) {
    return res.status(400).json({ error: 'Invalid opportunity ID' });
  }

  const del = await pool.query(
      'DELETE FROM bookmarks WHERE user_id=$1 AND opp_id=$2',
      [req.uid, oppId]
  );

  if (!del.rowCount) {
    try {
      await pool.query(
          'INSERT INTO bookmarks VALUES($1,$2)',
          [req.uid, oppId]
      );
    } catch (e) {
      if (e.code === '23503') {
        return res.status(404).json({ error: 'Opportunity not found' });
      }
      throw e;
    }
  }

  res.json({ saved: !del.rowCount });
}));

// ---------- useful / not useful voting ----------
app.post('/api/opportunities/:id/vote', auth, wrap(async (req, res) => {
  const oppId = Number(req.params.id);
  const useful = req.body.useful;

  if (!Number.isSafeInteger(oppId) || oppId <= 0) {
    return res.status(400).json({ error: 'Invalid opportunity ID' });
  }

  if (useful !== true && useful !== false && useful !== null) {
    return res.status(400).json({ error: 'Invalid vote' });
  }

  if (useful === null) {
    await pool.query(
        'DELETE FROM opportunity_votes WHERE user_id=$1 AND opp_id=$2',
        [req.uid, oppId]
    );
  } else {
    try {
      await pool.query(
          `INSERT INTO opportunity_votes (user_id, opp_id, useful)
         VALUES ($1, $2, $3)
         ON CONFLICT (user_id, opp_id)
         DO UPDATE SET
           useful = EXCLUDED.useful,
           updated_at = NOW()`,
          [req.uid, oppId, useful]
      );
    } catch (e) {
      if (e.code === '23503') {
        return res.status(404).json({ error: 'Opportunity not found' });
      }
      throw e;
    }
  }

  const counts = await pool.query(
      `SELECT
       COUNT(*) FILTER (WHERE useful=true)::int AS useful_count,
       COUNT(*) FILTER (WHERE useful=false)::int AS not_useful_count
     FROM opportunity_votes
     WHERE opp_id=$1`,
      [oppId]
  );

  res.json({
    my_vote: useful === null ? null : useful ? 'useful' : 'not_useful',
    useful_count: counts.rows[0].useful_count,
    not_useful_count: counts.rows[0].not_useful_count
  });
}));

// ---------- report opportunity ----------
app.post('/api/opportunities/:id/report', auth, wrap(async (req, res) => {
  const reason = String(req.body.reason || '').trim().slice(0, 300);

  if (reason.length < 3) {
    return res.status(400).json({ error: 'Please describe the problem' });
  }

  const dup = await pool.query(
      'SELECT 1 FROM reports WHERE opp_id=$1 AND user_id=$2 AND NOT resolved',
      [+req.params.id, req.uid]
  );

  if (dup.rowCount) return res.json({ ok: true });

  try {
    await pool.query(
        'INSERT INTO reports(opp_id,user_id,reason) VALUES($1,$2,$3)',
        [+req.params.id, req.uid, reason]
    );
  } catch (e) {
    if (e.code === '23503') {
      return res.status(404).json({ error: 'Opportunity not found' });
    }
    throw e;
  }

  res.json({ ok: true });
}));

// ---------- admin ----------
app.get('/api/admin/opportunities', admin, wrap(async (req, res) => {
  const r = await pool.query(
      `SELECT o.*,
       (SELECT COUNT(*)::int FROM reports r
        WHERE r.opp_id=o.id AND NOT r.resolved) AS open_reports
     FROM opportunities o
     ORDER BY o.id DESC`
  );

  res.json({ items: r.rows });
}));

function oppParams(value) {
  const cols = L.OPP_COLS;
  return { cols, vals: cols.map(c => value[c]) };
}

app.post('/api/admin/opportunities', admin, wrap(async (req, res) => {
  const { value, error } = L.normalizeOpp(req.body);
  if (error) return res.status(400).json({ error });

  const { cols, vals } = oppParams(value);
  const ph = cols.map((c, i) =>
      c === 'verified_on'
          ? `COALESCE($${i + 1}::date, CURRENT_DATE)`
          : `$${i + 1}`
  );

  try {
    const r = await pool.query(
        `INSERT INTO opportunities(${cols.join(',')})
       VALUES(${ph.join(',')}) RETURNING id`,
        vals
    );

    res.json({ id: r.rows[0].id });
  } catch (e) {
    if (e.code === '23505') {
      return res.status(409).json({ error: 'This title + link already exists' });
    }
    throw e;
  }
}));

app.put('/api/admin/opportunities/:id', admin, wrap(async (req, res) => {
  const { value, error } = L.normalizeOpp(req.body);
  if (error) return res.status(400).json({ error });

  const { cols, vals } = oppParams(value);
  const set = cols.map((c, i) =>
      c === 'verified_on'
          ? `verified_on=COALESCE($${i + 2}::date, verified_on)`
          : `${c}=$${i + 2}`
  );

  const r = await pool.query(
      `UPDATE opportunities SET ${set.join(',')} WHERE id=$1`,
      [+req.params.id, ...vals]
  );

  r.rowCount
      ? res.json({ ok: true })
      : res.status(404).json({ error: 'Opportunity not found' });
}));

app.delete('/api/admin/opportunities/:id', admin, wrap(async (req, res) => {
  await pool.query(
      'DELETE FROM opportunities WHERE id=$1',
      [+req.params.id]
  );

  res.json({ ok: true });
}));

app.get('/api/admin/reports', admin, wrap(async (req, res) => {
  const r = await pool.query(
      `SELECT r.id,r.reason,r.created_at,o.id AS opp_id,o.title,o.link,u.username
     FROM reports r
     JOIN opportunities o ON o.id=r.opp_id
     LEFT JOIN users u ON u.id=r.user_id
     WHERE NOT r.resolved
     ORDER BY r.id DESC`
  );

  res.json({ items: r.rows });
}));

app.post('/api/admin/reports/:id/resolve', admin, wrap(async (req, res) => {
  await pool.query(
      'UPDATE reports SET resolved=true WHERE id=$1',
      [+req.params.id]
  );

  res.json({ ok: true });
}));

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

(async () => {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL missing. Create a .env file.');
    process.exit(1);
  }

  try {
    await pool.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
  } catch (e) {
    console.error('Could not connect to database:', e.message);
    console.error('Check: Is PostgreSQL running? Are the password and database name in .env correct?');
    process.exit(1);
  }

  if (!ADMIN) {
    console.warn('Note: ADMIN_USERNAME is not set, admin panel will be disabled.');
  }

  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`PYOF running -> http://localhost:${port}`));
})();
