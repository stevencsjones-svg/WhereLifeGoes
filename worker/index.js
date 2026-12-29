// Serves the static site, plus three small endpoints for the paid report.
//   GET  /api/region               -> { sale }   whether the report is sold in the visitor's country
//   POST /api/unlock { orderID }   -> { code }   after PayPal confirms the payment
//   GET  /api/unlock?o=ID&c=CODE   -> { ok }     checks a saved report link

// Sold only where a seller this small has no local sales-tax registration to do.
// The report is free everywhere else. See the business plan before adding a country.
const SALE_COUNTRIES = ['US', 'CA', 'AU', 'NZ', 'ZA'];

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' },
});

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);

    if (url.pathname === '/api/region') {
      return json({ sale: SALE_COUNTRIES.includes((request.cf && request.cf.country) || '') });
    }
    if (url.pathname === '/api/unlock') {
      try {
        if (request.method === 'POST') {
          const body = await request.json().catch(() => ({}));
          const code = await env.PAYMENTS.unlock(String(body.orderID || ''));
          return code ? json({ code }) : json({ error: 'No completed payment found' }, 409);
        }
        const ok = await env.PAYMENTS.valid(url.searchParams.get('o') || '', url.searchParams.get('c') || '');
        return json({ ok });
      } catch (e) {
        console.error(e.message);
        return json({ error: 'Could not check the payment' }, 502);
      }
    }
    return json({ error: 'Not found' }, 404);
  },
};
