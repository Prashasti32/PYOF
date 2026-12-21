const CATEGORIES = {
  scholarship: 'Scholarship 🎓', jobs: 'Jobs & Internship sites 💼', user_testing: 'User testing 🧪',
  app_testing: 'App testing 📱', freelancing: 'Freelancing ✍️', other: 'Other 💡',
};
const EDUCATION = {
  school: 'School (up to Class 10)', senior: 'Class 11-12', diploma: 'Diploma / ITI',
  ug: 'Undergraduate (UG)', pg: 'Postgraduate (PG)', phd: 'PhD / Research',
};
const DEVICES = { android: 'Android phone', iphone: 'iPhone', windows: 'Windows laptop/PC', mac: 'Mac' };
const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'];
const STATUSES = ['active', 'hidden', 'dead'];

const toList = v => (Array.isArray(v) ? v : String(v || '').split(',')).map(s => String(s).trim());
const pick = (v, allowed) => [...new Set(toList(v).filter(s => allowed.includes(s)))];
const num = v => (v === '' || v == null || isNaN(+v) ? null : Math.round(+v));
const date = v => (/^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v : null);

// Admin form aur seed.json dono isi se validate hote hain
function normalizeOpp(b) {
  const title = String(b.title || '').trim().slice(0, 120);
  const link = String(b.link || '').trim().slice(0, 500);
  if (!title) return { error: 'Please enter a title' };
  if (!CATEGORIES[b.category]) return { error: 'Please choose a valid category' };
  if (!/^https?:\/\/\S+$/i.test(link)) return { error: 'Link must start with http:// or https://' };
  return { value: {
    title, link, category: b.category,
    description: String(b.description || '').trim().slice(0, 1000),
    eligibility: String(b.eligibility || '').trim().slice(0, 500),
    reward: String(b.reward || '').trim().slice(0, 200),
    payout_method: String(b.payout_method || '').trim().slice(0, 200),
    min_age: num(b.min_age), max_age: num(b.max_age),
    education: pick(b.education, Object.keys(EDUCATION)),
    states: pick(b.states, STATES),
    devices: pick(b.devices, Object.keys(DEVICES)),
    deadline: date(b.deadline), verified_on: date(b.verified_on),
    status: STATUSES.includes(b.status) ? b.status : 'active',
  } };
}
const OPP_COLS = ['title', 'category', 'description', 'link', 'eligibility', 'reward', 'payout_method', 'min_age',
  'max_age', 'education', 'states', 'devices', 'deadline', 'verified_on', 'status'];

module.exports = { CATEGORIES, EDUCATION, DEVICES, STATES, STATUSES, normalizeOpp, OPP_COLS, pick, num };
