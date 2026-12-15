// خريطة موقع ديناميكية: الصفحة الرئيسية + كل الامتحانات والاستطلاعات المنشورة للعموم
const SUPABASE_URL = 'https://dkeiemexsezjrrbdiegg.supabase.co';
const SUPABASE_KEY = 'sb_publishable_vcGo0lI-sYOFWJMR8coEbw_N3lnJw2J';
const x = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));

module.exports = async (req, res) => {
  const origin = `https://${req.headers['x-forwarded-host'] || req.headers.host}`;
  let rows = [];
  try {
    const r = await fetch(
      `${SUPABASE_URL}/rest/v1/exams?select=id,created_at&opts->>public=eq.true&order=created_at.desc&limit=5000`,
      { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` } }
    );
    rows = r.ok ? await r.json() : [];
  } catch (_) { /* نُرجع الصفحة الرئيسية على الأقل */ }

  const urls = [`<url><loc>${x(origin)}/</loc><changefreq>daily</changefreq><priority>1.0</priority></url>`]
    .concat(rows.filter(e => /^[A-Za-z0-9_-]+$/.test(String(e.id))).map(e => {
      const d = e.created_at ? new Date(e.created_at) : null;
      const lm = d && !isNaN(d) ? `<lastmod>${d.toISOString()}</lastmod>` : '';
      return `<url><loc>${x(origin)}/s/${x(e.id)}</loc>${lm}<changefreq>weekly</changefreq><priority>0.7</priority></url>`;
    }));

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`);
};
