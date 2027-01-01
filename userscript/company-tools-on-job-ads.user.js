// ==UserScript==
// @name         What software does this company use? (on job ads)
// @namespace    https://listapal.pages.dev
// @version      1.0.0
// @description  Adds a small button to job ads on Greenhouse, Lever, Ashby, Workable, SmartRecruiters and Rippling. Click it to see which software the company works with, how big it is and how many jobs it has open.
// @author       Listapal
// @license      MIT
// @homepageURL  https://listapal.pages.dev/company-software-lookup
// @supportURL   https://listapal.pages.dev/support
// @icon         https://listapal.pages.dev/img/icon.png
// @match        https://boards.greenhouse.io/*
// @match        https://job-boards.greenhouse.io/*
// @match        https://boards.eu.greenhouse.io/*
// @match        https://job-boards.eu.greenhouse.io/*
// @match        https://jobs.lever.co/*
// @match        https://jobs.eu.lever.co/*
// @match        https://jobs.ashbyhq.com/*
// @match        https://apply.workable.com/*
// @match        https://jobs.smartrecruiters.com/*
// @match        https://careers.smartrecruiters.com/*
// @match        https://ats.rippling.com/*
// @grant        GM.xmlHttpRequest
// @connect      listapal.pages.dev
// @noframes
// @run-at       document-idle
// ==/UserScript==

// Nothing is sent until you click the button. Then the company's name, taken from the page's address,
// goes to the free Listapal API, which doesn't store it. There is no tracking and there are no ads.

(function () {
    'use strict';

    const API = 'https://listapal.pages.dev/api/company?q=';

    /** The company's name in the address, such as "stripe" in job-boards.greenhouse.io/stripe/jobs/1. */
    function company() {
        const parts = location.pathname.split('/').filter(Boolean);
        const first = parts[0] === 'embed' ? new URLSearchParams(location.search).get('for') : parts[0];
        if (!first || /^(j|jobs?|search|login|api)$/i.test(first)) return null;
        let name = first;
        try { name = decodeURIComponent(first); } catch { /* an address that isn't encoded properly */ }
        // "AcmeInc2" becomes "AcmeInc", and "acme-careers" becomes "acme".
        return name.replace(/[-_ ]?(careers?|jobs|hiring|recruiting)$/i, '').replace(/(?<=[a-z]{3})\d+$/i, '').replace(/[-_]+/g, ' ').trim() || null;
    }

    function ask(name) {
        return new Promise((resolve, reject) => {
            GM.xmlHttpRequest({
                method: 'GET',
                url: API + encodeURIComponent(name),
                timeout: 15000,
                onload: (r) => { try { resolve({ status: r.status, data: JSON.parse(r.responseText) }); } catch (e) { reject(e); } },
                onerror: reject,
                ontimeout: reject,
            });
        });
    }

    /** Makes an element. Text is always set as text, never as HTML. */
    function el(tag, text, className) {
        const node = document.createElement(tag);
        if (text) node.textContent = text;
        if (className) node.className = className;
        return node;
    }

    const STYLE = `
        :host { all: initial; position: fixed; right: 20px; bottom: 20px; z-index: 2147483000; font: 15px/1.45 Inter, "Segoe UI", system-ui, sans-serif; color: #1d2433; }
        button { all: unset; cursor: pointer; box-sizing: border-box; }
        button:focus-visible, a:focus-visible { outline: 2px solid #1b64be; outline-offset: 2px; }
        .open { padding: 10px 16px; border-radius: 10px; background: #1b64be; color: #fff; font-weight: 500; box-shadow: 0 4px 16px rgba(29, 36, 51, .22); }
        .card { width: 320px; max-width: calc(100vw - 40px); max-height: min(560px, calc(100vh - 40px)); overflow: auto; box-sizing: border-box; padding: 18px 20px 16px; border-radius: 14px; background: #fff; box-shadow: 0 10px 40px rgba(29, 36, 51, .25); }
        .top { display: flex; justify-content: space-between; align-items: start; gap: 12px; }
        h2 { margin: 0; font-size: 18px; line-height: 1.3; font-weight: 600; }
        .close { font-size: 20px; line-height: 1; padding: 2px 4px; color: #5c6575; }
        p { margin: 4px 0 0; color: #5c6575; font-size: 14px; }
        ul { list-style: none; margin: 12px 0 0; padding: 0; }
        li { display: flex; justify-content: space-between; gap: 14px; padding: 7px 0; border-top: 1px solid #e4e8ef; }
        li span:last-child { color: #5c6575; font-size: 13px; text-align: right; }
        a { color: #1b64be; }
    `;

    function start() {
        if (document.getElementById('listapal-company-tools') || !company()) return;
        const host = el('div');
        host.id = 'listapal-company-tools';
        const root = host.attachShadow({ mode: 'closed' });
        const style = el('style');
        style.textContent = STYLE;
        const open = el('button', 'What software do they use?', 'open');
        open.type = 'button';
        root.append(style, open);
        document.body.append(host);

        open.addEventListener('click', async () => {
            const name = company();
            if (!name) return;
            open.textContent = 'Looking…';
            let answer = null;
            try { answer = await ask(name); } catch { /* shown below */ }
            open.textContent = 'What software do they use?';

            const card = el('div', '', 'card');
            card.setAttribute('role', 'dialog');
            card.setAttribute('aria-label', 'Company software');
            const top = el('div', '', 'top');
            const close = el('button', '×', 'close');
            close.type = 'button';
            close.setAttribute('aria-label', 'Close');
            close.addEventListener('click', () => { card.replaceWith(open); open.focus(); });
            const found = answer?.status === 200 ? answer.data : null;
            top.append(el('h2', found ? found.name : 'Not found'), close);
            card.append(top);

            if (found) {
                const facts = [found.industry, found.people && `${found.people} people`, found.openJobs && `${found.openJobs.toLocaleString('en-US')} open jobs`].filter(Boolean);
                if (facts.length) card.append(el('p', facts.join(', ')));
                const list = el('ul');
                for (const tool of found.software ?? []) {
                    const row = el('li');
                    row.append(el('span', tool.name), el('span', (tool.seenIn ?? []).join(', ')));
                    list.append(row);
                }
                card.append(list);
                const more = (found.softwareFound ?? 0) - (found.software ?? []).length;
                const foot = el('p', more > 0 ? `${more} more found. ` : '');
                foot.style.marginTop = '12px';
                const link = el('a', 'Look up another company');
                link.href = 'https://listapal.pages.dev/company-software-lookup';
                link.target = '_blank';
                link.rel = 'noopener';
                foot.append(link);
                card.append(foot);
            } else {
                card.append(el('p', answer?.status === 404 ? `We don't have ${name} yet.` : 'The lookup could not be reached. Try again in a minute.'));
            }
            open.replaceWith(card);
            close.focus();
        });
    }

    start();
    // These sites change pages without loading a new one.
    let last = location.href;
    setInterval(() => {
        if (location.href === last) return;
        last = location.href;
        const old = document.getElementById('listapal-company-tools');
        if (old) old.remove();
        start();
    }, 1000);
}());
