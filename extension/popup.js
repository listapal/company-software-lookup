import { lookUp, HOME } from './look.js';
import { MARKS } from './marks.js';
const out = document.getElementById('out'), box = document.getElementById('q'); const num = (n) => n.toLocaleString('en'); const up = (s) => s[0].toUpperCase() + s.slice(1);
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; }; const link = (path, p) => el('a', { href: `${HOME}/${path}`, target: '_blank', rel: 'noopener', ...p });

/** Who a page is about. On a job board or LinkedIn the address holds the company's short name. */
export function whoIs(address) {
    let u; try { u = new URL(address); } catch { return null; } if (!/^https?:$/.test(u.protocol)) return null; const host = u.hostname.toLowerCase().replace(/^www\./, ''); const part = u.pathname.split('/').filter(Boolean).map((s) => { try { return decodeURIComponent(s); } catch { return s; } });
    const name = (s) => (s ? { name: s.replace(/[-_+]+/g, ' ').trim(), own: false } : null);
    if (/(^|\.)linkedin\.com$/.test(host)) return /^(company|school)$/.test(part[0] ?? '') ? name(part[1]) : null;
    if (/^(job-)?boards(\.eu)?\.greenhouse\.io$/.test(host)) return name(part[0] === 'embed' ? u.searchParams.get('for') : part[0]);
    if (/^jobs(\.eu)?\.lever\.co$|^jobs\.ashbyhq\.com$|^(jobs|careers)\.smartrecruiters\.com$|^apply\.workable\.com$|^ats\.rippling\.com$/.test(host)) return name(part[0]);
    const sub = host.match(/^([a-z0-9-]+)\.(?:wd\d+\.)?(?:myworkdayjobs\.com|bamboohr\.com|recruitee\.com|breezy\.hr|teamtailor\.com|jobs\.personio\.(?:com|de)|pinpointhq\.com|workable\.com)$/); if (sub) return name(sub[1]);
    if (!host.includes('.') || /^[\d.]+$/.test(host)) return null; return { name: host, own: true };
}
// Runs inside the open page. It only answers which of our marks are there; the page itself stays where it is.
function marksHere(lists) { const seen = `${document.documentElement.outerHTML.slice(0, 4e6)}\n${performance.getEntriesByType('resource').map((r) => r.name).join('\n')}`.toLowerCase(); return lists.flatMap((l, i) => (l.some((t) => seen.includes(t)) ? [i] : [])); }
async function onPage(tab) { try { const [r] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: marksHere, args: [MARKS.map((m) => m[1])] }); return (r?.result ?? []).map((i) => MARKS[i][0]); } catch { return []; } }

function show(c, who, page = []) {
    const kids = [];
    if (c) {
        const facts = [c.industry, c.people && `${c.people} people`, c.jobs && `${num(c.jobs)} open ${c.jobs === 1 ? 'job' : 'jobs'}`, c.system && `hires with ${c.system}`].filter(Boolean).join(', ');
        kids.push(el('h1', { textContent: c.name })); if (facts) kids.push(el('p', { className: 'soft', textContent: up(facts) }));
        kids.push(el('h2', { textContent: 'At the company' }), el('ul', {}, ...c.tools.map((t) => el('li', {}, t.page ? link(t.page, { textContent: t.name }) : el('b', { style: 'font-weight:500', textContent: t.name }), el('span', { textContent: up(t.seen.join(', ')) })))));
        if (c.more > 0) kids.push(link('finder', { className: 'go', textContent: `${num(c.more)} more in Finder` }));
    } else kids.push(el('h1', { textContent: who }), el('p', { className: 'soft', textContent: page.length ? 'Not in our company data yet.' : 'Not in our company data yet. Try another spelling, or its website.' }));
    const rest = page.filter((t) => !c?.tools.some((x) => x.name === t)); if (rest.length) kids.push(el('h2', { textContent: c ? 'Also on this website' : 'On this website' }), el('div', { className: 'tags' }, ...rest.map((t) => el('span', { textContent: t }))));
    out.replaceChildren(...kids);
}
const say = (t) => out.replaceChildren(el('p', { className: 'soft', textContent: t })); const offline = () => say('Our company data couldn’t be loaded. Check your connection and try again.');
let turn = 0;
document.getElementById('form').addEventListener('submit', async (e) => { e.preventDefault(); const typed = box.value.trim(); if (typed.length < 2) return; const now = ++turn; try { const c = await lookUp(typed, true); if (now === turn) show(c, typed); } catch { if (now === turn) offline(); } });
export async function start() {
    const now = ++turn; const [tab] = await chrome.tabs.query({ active: true, currentWindow: true }); const who = whoIs(tab?.url ?? ''); if (!who) return say('Open a company’s website, job ad or LinkedIn page, or type a name.');
    const [c, page] = await Promise.all([lookUp(who.name, true).catch(() => undefined), who.own ? onPage(tab) : []]); if (now !== turn) return; if (c === undefined && !page.length) return offline(); show(c ?? null, who.name, page);
}
start();
