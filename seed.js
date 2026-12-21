// Usage: npm run seed   (data/seed.json ki entries database me daal deta hai, duplicate skip karta hai)
const fs = require('fs');
const path = require('path');
const pool = require('./db');
const { normalizeOpp, OPP_COLS } = require('./lib');

(async () => {
  await pool.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
  const items = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'seed.json'), 'utf8'));
  let added = 0, skipped = 0;
  for (const [i, it] of items.entries()) {
    const { value, error } = normalizeOpp(it);
    if (error) { console.log(`Entry #${i + 1} skip (${error})`); skipped++; continue; }
    const vals = OPP_COLS.map(c => value[c]);
    const ph = OPP_COLS.map((c, k) => c === 'verified_on' ? `COALESCE($${k + 1}::date, CURRENT_DATE)` : `$${k + 1}`);
    const r = await pool.query(`INSERT INTO opportunities(${OPP_COLS.join(',')}) VALUES(${ph.join(',')}) ON CONFLICT (title, link) DO NOTHING`, vals);
    r.rowCount ? added++ : skipped++;
  }
  console.log(`Done. Added: ${added}, skipped: ${skipped}`);
  await pool.end();
})().catch(e => { console.error('Seed fail:', e.message); process.exit(1); });
