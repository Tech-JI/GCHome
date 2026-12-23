const endpoint = 'https://campuslife.sjtu.edu.cn/api/jczs/';

function latestSample(samples) {
  const sample = Array.isArray(samples) ? samples.at(-1) : null;
  if (typeof sample?.time !== 'string' || !Number.isFinite(sample.rate)) return null;
  return { time: sample.time, rate: sample.rate };
}

export async function dining(url, method, read = fetch) {
  const id = url.searchParams.get('id');
  if (method !== 'GET') return new Response(null, { status: 405 });
  if (
    url.pathname !== '/api/dining/' ||
    url.searchParams.size !== Number(id !== null) ||
    (id !== null && !/^[1-8]00$/.test(id))
  ) {
    return new Response(null, { status: 400 });
  }
  try {
    const upstream = await read(endpoint + (id ? 'sub?id=' + id : 'main'), {
      credentials: 'omit',
      redirect: 'error',
      signal: AbortSignal.timeout(7500),
    });
    if (!upstream.ok) throw Error();
    const { code, data } = await upstream.json();
    if (code !== 0 || !(id ? Array.isArray(data?.subs) : Array.isArray(data))) throw Error();
    const result = id
      ? {
          scheduleDesc: data.scheduleDesc,
          subs: data.subs.map(({ name, isOpen, closeDesc, curRates }) => ({
            name,
            isOpen,
            closeDesc,
            latest: latestSample(curRates),
          })),
        }
      : data
          .filter((h) => h.campus === 'Minhang' && /^[1-8]00$/.test(h.id))
          .map(({ id, name, isOpen, note, rate }) => ({ id, name, isOpen, note, rate }));
    return Response.json(
      { result, checked: Date.now() },
      { headers: { 'Cache-Control': 'public, max-age=30', 'X-Content-Type-Options': 'nosniff' } },
    );
  } catch {
    return Response.json({ error: 'unavailable' }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}

export default {
  fetch(request, env) {
    const url = new URL(request.url);
    return url.pathname === '/api/dining/' ? dining(url, request.method) : env.ASSETS.fetch(request);
  },
};
