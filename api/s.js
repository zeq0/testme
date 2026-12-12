// صفحة معاينة المشاركة: تُرجع وسوم Open Graph لكل امتحان ثم تحوّل الزائر إلى الموقع
const SUPABASE_URL = 'https://dkeiemexsezjrrbdiegg.supabase.co';
const SUPABASE_KEY = 'sb_publishable_vcGo0lI-sYOFWJMR8coEbw_N3lnJw2J';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

module.exports = async (req, res) => {
  const id = String(req.query.id || '').replace(/[^A-Za-z0-9_-]/g, '');
  const origin = `https://${req.headers['x-forwarded-host'] || req.headers.host}`;
  const target = `${origin}/#/exam/${id}`;
  const shareUrl = `${origin}/s/${id}`;

  let title = 'امتحاني — أنشئ امتحاناً وشاركه';
  let desc = 'منصة لإنشاء الامتحانات ومشاركتها وتتبّع النتائج بسهولة.';
  let image = `${origin}/og-default.png`;

  try {
    if (id) {
      const r = await fetch(
        `${SUPABASE_URL}/rest/v1/exams?id=eq.${encodeURIComponent(id)}&select=title,opts,questions&limit=1`,
        { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` } }
      );
      const rows = r.ok ? await r.json() : [];
      const e = rows[0];
      if (e) {
        const o = e.opts || {};
        const poll = o.type === 'poll';
        const n = Array.isArray(e.questions) ? e.questions.length : 0;
        title = clip(e.title, 90);
        const parts = [poll ? 'استطلاع' : 'امتحان'];
        if (o.course) parts.push(o.course);
        if (o.owner) parts.push('د. ' + o.owner);
        if (n) parts.push(n + ' سؤال');
        const meta = parts.join(' · ');
        desc = o.desc ? clip(o.desc, 150) : meta;
        if (o.cover && /^https:\/\//i.test(o.cover)) image = o.cover;
      }
    }
  } catch (_) { /* نستخدم القيم الافتراضية */ }

  const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="امتحاني">
<meta property="og:locale" content="ar_AR">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:url" content="${esc(shareUrl)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(image)}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script>location.replace(${JSON.stringify(target)});</script>
</head>
<body><p><a href="${esc(target)}">${esc(title)}</a></p></body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=86400');
  res.status(200).send(html);
};
