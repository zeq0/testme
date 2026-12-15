// صفحة الامتحان القابلة للفهرسة في جوجل + معاينة المشاركة (Open Graph)
// - الامتحانات العامة: صفحة كاملة بمحتوى حقيقي + بيانات منظمة + زر لبدء الامتحان (تُفهرس)
// - الامتحانات الخاصة أو غير الموجودة: noindex مع تحويل مباشر للتطبيق
const SUPABASE_URL = 'https://dkeiemexsezjrrbdiegg.supabase.co';
const SUPABASE_KEY = 'sb_publishable_vcGo0lI-sYOFWJMR8coEbw_N3lnJw2J';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const ld = o => JSON.stringify(o).replace(/</g, '\\u003c');

module.exports = async (req, res) => {
  const id = String(req.query.id || '').replace(/[^A-Za-z0-9_-]/g, '');
  const origin = `https://${req.headers['x-forwarded-host'] || req.headers.host}`;
  const target = `${origin}/#/exam/${id}`;
  const shareUrl = `${origin}/s/${id}`;

  let title = 'امتحاني — أنشئ امتحاناً وشاركه';
  let desc = 'منصة لإنشاء الامتحانات ومشاركتها وتتبّع النتائج بسهولة.';
  let image = `${origin}/og-default.png`;
  let found = false, isPublic = false, poll = false, course = '', owner = '', n = 0;

  try {
    if (id) {
      const r = await fetch(
        `${SUPABASE_URL}/rest/v1/exams?id=eq.${encodeURIComponent(id)}&select=title,opts,questions&limit=1`,
        { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` } }
      );
      const rows = r.ok ? await r.json() : [];
      const e = rows[0];
      if (e) {
        found = true;
        const o = e.opts || {};
        isPublic = o.public === true || o.public === 'true';
        poll = o.type === 'poll';
        course = o.course || ''; owner = o.owner || '';
        n = Array.isArray(e.questions) ? e.questions.length : 0;
        title = clip(e.title, 90);
        const parts = [poll ? 'استطلاع' : 'امتحان'];
        if (course) parts.push(course);
        if (owner) parts.push('د. ' + owner);
        if (n) parts.push(n + ' سؤال');
        desc = o.desc ? clip(o.desc, 150) : parts.join(' · ');
        if (o.cover && /^https:\/\//i.test(o.cover)) image = o.cover;
      }
    }
  } catch (_) { /* نستخدم القيم الافتراضية */ }

  const indexable = found && isPublic;
  const kind = poll ? 'استطلاع' : 'امتحان';
  const pageTitle = indexable ? `${title} — ${kind} إلكتروني` : title;

  const head = `<meta charset="utf-8">
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="${indexable ? 'index,follow,max-image-preview:large' : 'noindex,nofollow'}">
<link rel="canonical" href="${esc(shareUrl)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="امتحاني">
<meta property="og:locale" content="ar_AR">
<meta property="og:title" content="${esc(pageTitle)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:url" content="${esc(shareUrl)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(pageTitle)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(image)}">`;

  let html;
  if (indexable) {
    const data = {
      '@context': 'https://schema.org',
      '@type': 'Quiz',
      name: title,
      description: desc,
      inLanguage: 'ar',
      url: shareUrl,
      image,
      isAccessibleForFree: true,
      ...(course ? { about: { '@type': 'Thing', name: course } } : {}),
      ...(owner ? { author: { '@type': 'Person', name: owner } } : {}),
      provider: { '@type': 'Organization', name: 'امتحاني', url: origin }
    };
    html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
${head}
<script type="application/ld+json">${ld(data)}</script>
<style>
:root{--bg:#f4f6fb;--card:#fff;--ink:#172033;--mute:#69758a;--pri:#4f46e5;--line:#e6eaf2}
@media(prefers-color-scheme:dark){:root{--bg:#0b1120;--card:#121c30;--ink:#edf2ff;--mute:#9aa8c0;--pri:#9b9aff;--line:#26334a}}
body{margin:0;background:var(--bg);color:var(--ink);font-family:'IBM Plex Sans Arabic',Tahoma,sans-serif;line-height:1.8}
main{max-width:720px;margin:0 auto;padding:40px 20px}
.card{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:28px}
h1{margin:0 0 8px;font-size:28px}
.mute{color:var(--mute)}
dl{display:grid;grid-template-columns:auto 1fr;gap:6px 16px;margin:18px 0}
dt{color:var(--mute)}dd{margin:0;font-weight:600}
a.btn{display:inline-block;background:var(--pri);color:#fff;text-decoration:none;padding:12px 26px;border-radius:12px;font-weight:700;margin-top:8px}
a.home{color:var(--pri);margin-inline-start:16px}
</style>
</head>
<body>
<main><article class="card">
<p class="mute">${kind} إلكتروني</p>
<h1>${esc(title)}</h1>
<p>${esc(desc)}</p>
<dl>
${course ? `<dt>المقرر</dt><dd>${esc(course)}</dd>` : ''}
${owner ? `<dt>الدكتور</dt><dd>${esc(owner)}</dd>` : ''}
${n ? `<dt>عدد الأسئلة</dt><dd>${n}</dd>` : ''}
</dl>
<a class="btn" href="${esc(target)}">${poll ? 'شارك في الاستطلاع' : 'ابدأ الامتحان'}</a>
<a class="home" href="${esc(origin)}/">كل الامتحانات</a>
</article></main>
</body>
</html>`;
  } else {
    html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
${head}
<script>location.replace(${JSON.stringify(target)});</script>
</head>
<body><p><a href="${esc(target)}">${esc(title)}</a></p></body>
</html>`;
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=86400');
  res.status(200).send(html);
};
