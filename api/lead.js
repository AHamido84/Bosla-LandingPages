// Vercel serverless function: POST /api/lead  ->  Monday.com (same board as the main site)
// Env var required: MONDAY_TOKEN (Project → Settings → Environment Variables).
// Uses only status labels that already exist on the board; the full request detail goes into the notes column.
const BOARD_ID = 5108026540;
const API_VERSION = '2026-10';
// Board groups follow the lead's status, so every new lead lands in the "new" group; the lead type goes into the source column.
const NEW_GROUP = 'group_mm9ef3ce';
const NEW_STATUS = 'جديد';
// Source = the landing page the visitor came from. Direct visits fall back by role (company/government -> business page, others -> students page).
const SOURCES = { business: 'صفحة هبوط الشركات', students: 'صفحة هبوط الطلاب' };
const DATA_SOURCE = 'ملء الفورم';
const NOTIFY_USERS = [79792126, 115275119, 120406950, 122266775];
const COL = { person: 'text_mm961w74', email: 'email_mm96wbf5', phone: 'text_mm969rgh', source: 'color_mma9j1z3', dataSource: 'color_mma9j190', status: 'color_mm9644nh', type: 'color_mm9rajhq', utm: 'text_mm9rn6wr', notes: 'long_text_mm96yvmy' };

const ROLES = {
  company:    { label: 'ممثل شركة', group: 'org', services: ['تطوير القيادات', 'تحديد الاحتياجات التدريبية', 'بناء فرق العمل', 'الكوتشينج القيادي', 'تقييمات بيركمان', 'أخرى (أحتاج إلى استشارة تشخيصية)'] },
  government: { label: 'ممثل جهة حكومية', group: 'org', services: ['تطوير القيادات', 'تحديد الاحتياجات التدريبية', 'بناء فرق العمل', 'الكوتشينج القيادي', 'تقييمات بيركمان', 'أخرى (أحتاج إلى استشارة تشخيصية)'] },
  school:     { label: 'ممثل مدرسة أو مؤسسة تعليمية', group: 'ws', services: ['برامج التوجيه المهني للمدرسة', 'ورش الإرشاد الأكاديمي للطلاب', 'تقييمات بيركمان للمدارس', 'شراكة تعليمية'] },
  parent:     { label: 'ولي أمر', group: 'ind' },
  student:    { label: 'طالب', group: 'ind' },
  individual: { label: 'فرد مهتم بتطوير الذات', group: 'ind' },
};
const LP = { business: 'صفحة هبوط الشركات (B2B)', students: 'صفحة هبوط الطلاب والمدارس' };
const IND_SERVICES = ['اللقاء التعريفي المجاني (30 دقيقة)', 'اختيار التخصص الجامعي واكتشاف الميول', 'جلسة قراءة مقياس بيركمان الفردية', 'استشارة مهنية'];

// map to an existing status label on the board
function statusLabel(role, service) {
  if (role === 'company' || role === 'government') {
    if (service === 'بناء فرق العمل') return 'تقييم فرق العمل';
    if (['تطوير القيادات', 'تقييمات بيركمان', 'الكوتشينج القيادي'].includes(service)) return 'التقييم السلوكي للقيادات';
    return 'استفسار جهة';
  }
  if (role === 'school') return 'ورشة: التوجيه المهني';
  if (service === 'اللقاء التعريفي المجاني (30 دقيقة)') return 'لقاء تعريفي مجاني (فرد)';
  if (service === 'جلسة قراءة مقياس بيركمان الفردية') return 'تقييم + جلسة قراءة (فرد)';
  return 'استفسار فرد';
}

// Tolerate a pasted value with spaces, quotes or a "Bearer " prefix.
const TOKEN = () => String(process.env.MONDAY_TOKEN || '').trim().replace(/^["']|["']$/g, '').replace(/^Bearer\s+/i, '').trim();
const clean = (v, n = 300) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);
const hits = new Map();

async function monday(query, variables) {
  const r = await fetch('https://api.monday.com/v2', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: TOKEN(), 'API-Version': API_VERSION },
    body: JSON.stringify({ query, variables }),
  });
  const j = await r.json();
  if (!r.ok || j.errors || j.error_message) throw new Error(JSON.stringify(j.errors || j.error_message || r.status));
  return j.data;
}

module.exports = async (req, res) => {
  // Health check, no side effects: GET /api/lead?check=1 says whether the token is set and whether Monday accepts it.
  if (req.method === 'GET' && req.query && req.query.check) {
    if (!TOKEN()) return res.status(200).json({ ok: false, token: false, error: 'not_configured' });
    try {
      const d = await monday(`query($b:[ID!]){me{id} boards(ids:$b){id groups{id}}}`, { b: [BOARD_ID] });
      const board = d.boards && d.boards[0];
      return res.status(200).json({ ok: !!board && board.groups.some(g => g.id === NEW_GROUP), token: true, board: !!board, group: !!board && board.groups.some(g => g.id === NEW_GROUP) });
    } catch (e) {
      return res.status(200).json({ ok: false, token: true, error: 'upstream', detail: String(e.message).slice(0, 300) });
    }
  }
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0] || 'x';
  const now = Date.now(); const h = (hits.get(ip) || []).filter(t => now - t < 600000);
  if (h.length >= 10) return res.status(429).json({ ok: false, error: 'rate' });
  hits.set(ip, [...h, now]);

  let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  b = b || {};
  if (b.website) return res.json({ ok: true });              // honeypot
  if (Number(b.elapsed) < 3000) return res.json({ ok: true }); // too fast = bot

  const role = ROLES[b.role] ? b.role : null;
  const R = role && ROLES[role];
  const name = clean(b.name, 120), org = clean(b.org, 160), title = clean(b.title, 120), edu = clean(b.edu, 60);
  const email = clean(b.email, 160), city = clean(b.city, 80), details = clean(b.details, 3000), service = clean(b.service, 120);
  const phone = clean(b.phone, 20);
  const errors = {};
  if (!role) errors.role = 1;
  if (!name) errors.name = 1;
  if (!/^\+\d{8,15}$/.test(phone)) errors.phone = 1;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 1;
  if (R && R.group !== 'ind' && !org) errors.org = 1;
  if (R && !(R.services || IND_SERVICES).includes(service)) errors.service = 1;
  if (b.consent !== true) errors.consent = 1;
  if (role === 'student' && b.minor === true && b.guardian_consent !== true) errors.guardian = 1;
  if (Object.keys(errors).length) return res.status(422).json({ ok: false, errors });
  if (!TOKEN()) return res.status(503).json({ ok: false, error: 'not_configured' });

  const lpName = LP[clean(b.from, 40)] || 'نموذج التسجيل المباشر';
  const host = (() => { try { return new URL(String(b.page)).hostname; } catch { return ''; } })();
  const lpKey = LP[clean(b.from, 40)] ? clean(b.from, 40)
    : host.startsWith('business.') ? 'business' : host.startsWith('students.') ? 'students'
    : (role === 'company' || role === 'government' ? 'business' : 'students');
  const ft = b.first_touch || {}, lt = b.last_touch || {};
  const utmStr = lt.utm_source ? [lt.utm_source, lt.utm_medium, lt.utm_campaign].filter(Boolean).map(x => clean(x, 80)).join(' / ') : lpName;
  const when = new Date().toLocaleString('ar-SA-u-nu-latn', { timeZone: 'Asia/Riyadh', dateStyle: 'medium', timeStyle: 'short' });
  const fmt = (t) => ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid', 'referrer', 'landing']
    .filter(k => t[k]).map(k => `${k}: ${clean(t[k], 200)}`).join(' | ') || '—';
  const notes = [
    details || '—', '',
    `الصفة: ${R.label}`,
    `الخدمة المطلوبة: ${service}`,
    org && `الجهة: ${org}`,
    title && `المسمى الوظيفي: ${title}`,
    edu && `المرحلة الدراسية: ${edu}`,
    city && `المدينة: ${city}`,
    role === 'student' && (b.minor ? 'الطالب قاصر — أكّد موافقة ولي الأمر' : 'الطالب: 18 سنة أو أكثر'),
    `صفحة الهبوط: ${lpName}`,
    `آخر مصدر: ${fmt(lt)}`,
    `أول مصدر: ${fmt(ft)}`,
    `الصفحة: ${clean(b.page, 300)}`,
    `التاريخ: ${when} (الرياض)`,
  ].filter(Boolean).join('\n');

  const typeLabel = statusLabel(role, service);
  const cols = {
    [COL.person]: name,
    [COL.phone]: phone,
    [COL.source]: { label: SOURCES[lpKey] },
    [COL.dataSource]: { label: DATA_SOURCE },
    [COL.status]: { label: NEW_STATUS },
    [COL.type]: { label: typeLabel },
    [COL.utm]: utmStr,
    [COL.notes]: { text: notes },
  };
  if (email) cols[COL.email] = { email, text: email };

  try {
    const d = await monday(
      `mutation($b:ID!,$g:String!,$n:String!,$c:JSON!){create_item(board_id:$b,group_id:$g,item_name:$n,column_values:$c,create_labels_if_missing:true){id}}`,
      { b: BOARD_ID, g: NEW_GROUP, n: org || name, c: JSON.stringify(cols) });
    const id = d.create_item.id;
    const text = `طلب جديد من ${lpName} — ${R.label}: ${service} — ${name}${org ? ' / ' + org : ''} — المصدر: ${utmStr}`;
    await Promise.allSettled(NOTIFY_USERS.map(u => monday(
      `mutation($u:ID!,$t:ID!,$x:String!){create_notification(user_id:$u,target_id:$t,text:$x,target_type:Project){text}}`,
      { u, t: id, x: text })));
    return res.json({ ok: true });
  } catch (e) {
    console.error('monday_error', e.message, JSON.stringify({ role, name, org, email, phone, service }));
    return res.status(502).json({ ok: false, error: 'upstream', detail: String(e.message).slice(0, 300) });
  }
};
