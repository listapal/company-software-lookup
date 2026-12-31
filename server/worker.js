// The free API and the MCP server for AI assistants. Both read the same files as the lookup page. Nothing is stored.
let ASSETS; const kept = new Map(); const BASE = 'https://listapal.pages.dev';
async function get(p, as) { if (kept.has(p)) return kept.get(p); const r = await ASSETS.fetch(new Request(`${BASE}/look/${p}`)); if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { status: r.status }); const v = await r[as](); if (kept.size > 300) kept.clear(); kept.set(p, v); return v; }
const about = () => get('about.json', 'json');
const text = new TextEncoder();
const hash = async (s) => new Uint8Array(await crypto.subtle.digest('SHA-256', text.encode(s))); const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
const plain = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/æ/g, 'ae').replace(/^the\s+/, '').replace(/[^a-z0-9]+/g, '');
const short = (s) => { for (let i = 0; i < 3; i += 1) s = s.replace(/[,\s]+(inc|incorporated|llc|ltd|limited|gmbh|ag|se|sa|sas|b\.?v\.?|n\.?v\.?|plc|corp|corporation|co|company|ab|as|a\/s|oy|srl|spa|kg|pty|pte|holdings?)\.?$/i, ''); return s; };
async function open(key) {
    const h = hex(await hash(`listapal|${key}`)); const row = (await get(`${h.slice(0, 2)}${h[2] < '8' ? 0 : 1}.txt`, 'text')).split('\n').find((l) => l.startsWith(`${h.slice(3, 13)} `)); if (!row) return null;
    const b = Uint8Array.from(atob(row.slice(11)), (c) => c.charCodeAt(0)); for (let i = 0; i < b.length; i += 32) { const pad = await hash(`${h.slice(13)}.${i / 32}`); for (let j = 0; j < 32 && i + j < b.length; j += 1) b[i + j] ^= pad[j]; } return JSON.parse(new TextDecoder().decode(b));
}
const siteOf = (s) => { const m = s.trim().toLowerCase().replace(/^[a-z]+:\/\//, '').split(/[/?#:\s]/)[0].replace(/^www\./, ''); return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(m) ? m : null; };
/** A company by website or by name, or null. */
async function lookUp(typed, guess = false) {
    const D = await about(); let got = null; const site = siteOf(typed);
    if (site) { const p = site.split('.'); for (let i = 0; i < p.length - 1 && !got; i += 1) got = await open(p.slice(i).join('.')); }
    else { const k = plain(short(typed.trim())); if (k.length > 1) { got = await open(`name:${k}`); if (typeof got === 'string') got = await open(got); if (!got && guess) for (const end of ['com', 'io', 'ai']) if ((got = await open(`${k}.${end}`))) break; } }
    if (!got) return null; const [name, web, sys, cc, ind, size, jobs, total, show, left] = got;
    return { name, site: web, system: D.systems[sys] ?? null, country: D.countries[cc] ?? null, industry: D.industries[ind] ?? null, people: D.sizes[size] ?? null, jobs, total, day: D.day, tools: show.map((v) => ({ name: D.tools[v >> 3][0], kind: D.kinds[D.tools[v >> 3][1]], page: D.tools[v >> 3][2], seen: [[1, 'job ads'], [2, 'website'], [4, 'domain records']].filter(([b]) => v & b).map(([, t]) => t) })), more: total - show.length, left: left.map(([k, c]) => ({ kind: D.kinds[k], n: c })) };
}
const listed = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0] ?? '');

const page = (p) => (p ? `${BASE}/${p}` : null);
const shape = (c) => ({ name: c.name, website: c.site || null, industry: c.industry, people: c.people, country: c.country, openJobs: c.jobs, hiringSystem: c.system, software: c.tools.map((t) => ({ name: t.name, for: t.kind, seenIn: t.seen, companies: page(t.page) })), softwareFound: c.total, moreByUse: Object.fromEntries(c.left.map((k) => [k.kind, k.n])), readOn: c.day, page: `${BASE}/company-software-lookup#${encodeURIComponent(c.site || c.name)}` });

/** A list by software or by role: exact name first, then a name that starts with or holds the words. */
async function findList(typed, kinds) {
    const all = (await get('lists.json', 'json')).filter((l) => kinds.includes(l[2])); const k = plain(typed); if (k.length < 2) return { near: [] }; const names = (l) => [l[0], l[1], ...l[1].split(/ and | or |[/(),]/)].map(plain).filter(Boolean); const one = k.replace(/s$/, '');
    const hit = all.find((l) => names(l).includes(k)) ?? all.find((l) => names(l).some((n) => n.replace(/s$/, '') === one)) ?? (k.length > 3 ? all.find((l) => names(l).some((n) => n.startsWith(one) && one.length > n.length * 0.75)) : null); if (hit) return { list: await get(`l/${hit[3]}.json`, 'json') };
    const words = typed.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2); return { near: all.filter((l) => words.some((w) => l[1].toLowerCase().includes(w.replace(/s$/, '')))).slice(0, 12).map((l) => l[1]) };
}
const listed_ = (l) => ({ name: l.name, companies: l.count, examples: l.rows.map(([name, website, country, job, link]) => ({ name, website: website || null, country: country || null, ...(job ? { job, link } : {}) })), readOn: l.day, page: page(l.path) });

const TOOLS = [
    { name: 'look_up_company', title: 'What software a company uses', description: 'Shows software that a company uses, such as its CRM, HR, finance, data, cloud and AI tools, and where each was seen: in its job ads, on its website or in its public domain records. Also its open jobs, size, industry and hiring system. Covers about 23,000 hiring companies, mostly in the US and Europe. Gives the main tools and counts the rest by use.', inputSchema: { type: 'object', properties: { company: { type: 'string', description: 'The company’s website or name, such as stripe.com or Stripe. A website is safer.' } }, required: ['company'], additionalProperties: false }, annotations: { title: 'What software a company uses', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
    { name: 'companies_using', title: 'Companies that use a software', description: 'Says how many companies use a software, such as HubSpot, Salesforce, Snowflake or Claude, with ten examples and a page with more.', inputSchema: { type: 'object', properties: { software: { type: 'string', description: 'The name of the software, such as HubSpot.' } }, required: ['software'], additionalProperties: false }, annotations: { title: 'Companies that use a software', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
    { name: 'companies_hiring', title: 'Companies that hire for a role', description: 'Says how many companies are hiring for a role, such as sales reps, data engineers or nurses, with ten examples, each with a job ad, and a page with more.', inputSchema: { type: 'object', properties: { role: { type: 'string', description: 'The role, in the plural, such as data engineers.' } }, required: ['role'], additionalProperties: false }, annotations: { title: 'Companies that hire for a role', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
];
async function run(name, args) {
    const typed = String(args?.[{ look_up_company: 'company', companies_using: 'software', companies_hiring: 'role' }[name]] ?? '').trim().slice(0, 200); if (typed.length < 2) return { error: 'Give a name with at least two letters.' };
    if (name === 'look_up_company') { const c = await lookUp(typed, true); return c ? shape(c) : { error: `We don’t have “${typed}”. Try the company’s website, such as stripe.com.` }; }
    const { list, near } = await findList(typed, name === 'companies_using' ? ['software', 'system'] : ['role', 'titled']); if (list) return listed_(list); return { error: `We have no list for “${typed}”.${near.length ? ` Close ones: ${near.join(', ')}.` : ''}` };
}
const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
async function answer(m) {
    if (!m || typeof m !== 'object' || m.jsonrpc !== '2.0' || typeof m.method !== 'string') return { jsonrpc: '2.0', id: m?.id ?? null, error: { code: -32600, message: 'Not a valid request' } }; if (m.id === undefined) return null; const ok = (result) => ({ jsonrpc: '2.0', id: m.id, result });
    if (m.method === 'initialize') return ok({ protocolVersion: VERSIONS.includes(m.params?.protocolVersion) ? m.params.protocolVersion : VERSIONS[0], capabilities: { tools: {} }, serverInfo: { name: 'listapal-company-lookup', title: 'Listapal: company software lookup', version: '1.0.0', websiteUrl: `${BASE}/free-company-api` }, instructions: 'Look up which software a company uses, or which companies use a software or hire for a role. The data comes from job ads, websites and public domain records. Each tool says where it was seen; a job ad can also name software for another reason.' });
    if (m.method === 'ping') return ok({}); if (m.method === 'tools/list') return ok({ tools: TOOLS });
    if (m.method === 'tools/call') { if (!TOOLS.some((t) => t.name === m.params?.name)) return { jsonrpc: '2.0', id: m.id, error: { code: -32602, message: `There is no tool called ${String(m.params?.name).slice(0, 60)}` } }; try { const r = await run(m.params.name, m.params.arguments); return ok({ content: [{ type: 'text', text: JSON.stringify(r) }], ...(r.error ? { isError: true } : {}) }); } catch { return ok({ content: [{ type: 'text', text: 'The data couldn’t be read. Try again in a minute.' }], isError: true }); } }
    return { jsonrpc: '2.0', id: m.id, error: { code: -32601, message: 'Method not found' } };
}
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type, accept, authorization, mcp-protocol-version, mcp-session-id, last-event-id', 'access-control-max-age': '86400', 'x-content-type-options': 'nosniff' };
const json = (body, status = 200, more = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...CORS, ...more } });
export default {
    async fetch(request, env) {
        ASSETS = env.ASSETS; const u = new URL(request.url); const path = u.pathname.replace(/\/+$/, ''); if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
        if (path === '/mcp') {
            if (request.method !== 'POST') { if (request.method === 'GET' && /text\/html/.test(request.headers.get('accept') ?? '')) return Response.redirect(`${BASE}/free-company-api`, 302); return json({ jsonrpc: '2.0', id: null, error: { code: -32000, message: 'Send a POST' } }, 405, { allow: 'POST, OPTIONS' }); }
            const text = await request.text(); let body; try { if (text.length > 100000) throw new Error(); body = JSON.parse(text); } catch { return json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Not valid JSON' } }, 400); }
            const out = Array.isArray(body) ? (await Promise.all(body.slice(0, 20).map(answer))).filter(Boolean) : await answer(body); return out === null || (Array.isArray(out) && !out.length) ? new Response(null, { status: 202, headers: CORS }) : json(out);
        }
        if (path.startsWith('/api')) {
            if (request.method !== 'GET' && request.method !== 'HEAD') return json({ error: 'Send a GET' }, 405); const [name, value] = { '/api/company': ['look_up_company', 'q'], '/api/companies-using': ['companies_using', 'software'], '/api/companies-hiring': ['companies_hiring', 'role'] }[path] ?? []; if (!name) return json({ error: `There is nothing here. See ${BASE}/free-company-api` }, 404);
            const typed = (u.searchParams.get(value) ?? u.searchParams.get('q') ?? '').trim(); if (typed.length < 2) return json({ error: `Add ?${value}= with a name. See ${BASE}/free-company-api` }, 400);
            try { const r = await run(name, { [{ look_up_company: 'company', companies_using: 'software', companies_hiring: 'role' }[name]]: typed }); return json(r, r.error ? 404 : 200, { 'cache-control': `public, max-age=${r.error ? 300 : 86400}` }); } catch { return json({ error: 'The data couldn’t be read. Try again in a minute.' }, 503, { 'retry-after': '60' }); }
        }
        return env.ASSETS.fetch(request);
    },
};
