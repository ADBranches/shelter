// One read-only request per endpoint; run on each independently verified network.
const [label, frontend, backend] = process.argv.slice(2);
if (!label || !frontend) {
  console.error('Usage: node scripts/network/smoke.mjs NETWORK FRONTEND_ORIGIN [AUTHORIZED_BACKEND_ORIGIN]');
  process.exit(2);
}
function origin(value) {
  const url = new URL(value);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
      url.pathname !== '/' || url.search || url.hash) throw new Error('Supply an origin without credentials or paths');
  if (url.protocol !== 'https:' && !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) throw new Error('HTTPS required outside loopback');
  return url.origin;
}
const base = origin(frontend);
const probes = [['frontend', base + '/', 'html'], ['frontend-api', base + '/api/v1/properties', 'properties']];
if (backend) {
  const api = origin(backend);
  probes.push(['backend-health', api + '/health', 'health'], ['backend-api', api + '/api/v1/properties', 'properties']);
}
const results = [];
for (const [name, url, expected] of probes) {
  const start = performance.now();
  try {
    const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(30000), headers: { Accept: expected === 'html' ? 'text/html' : 'application/json' } });
    const type = response.headers.get('content-type') || '';
    let valid = false;
    if (expected === 'html') {
      valid = type.includes('text/html');
      await response.body?.cancel();
    } else if (type.includes('application/json')) {
      const data = await response.json().catch(() => null);
      valid = expected === 'health' ? data?.status === 'healthy' : data?.success === true && Array.isArray(data?.data?.items);
    } else await response.body?.cancel();
    const headers = Object.fromEntries(['server','cf-ray','x-vercel-id','retry-after','ratelimit-limit','ratelimit-remaining','x-shelter-error-source'].map(key => [key,response.headers.get(key)]).filter(([,value]) => value !== null));
    results.push({ name, url, status: response.status, type, ms: Math.round(performance.now()-start), pass: response.ok && valid, headers });
  } catch (error) {
    results.push({ name, url, pass: false, error: error.cause?.code || error.name });
  }
}
console.log(JSON.stringify({ label, timestamp: new Date().toISOString(), note: 'Network label is operator supplied; confirm actual provider independently.', results }, null, 2));
process.exitCode = results.every(result => result.pass) ? 0 : 1;
