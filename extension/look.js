// Finds one company in the locked files. Only the first letters of a scrambled code are asked for, so nobody learns which company was looked up.
const HOME = 'https://listapal.pages.dev'; const kept = {}; const text = new TextEncoder();
const hash = async (s) => new Uint8Array(await crypto.subtle.digest('SHA-256', text.encode(s))); const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
const get = (p, as) => (kept[p] ??= fetch(`${HOME}/look/${p}`).then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r[as](); }).catch((e) => { delete kept[p]; throw e; })); const about = () => get('about.json', 'json');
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

export { lookUp, HOME };
