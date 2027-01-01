---
name: find-sales-leads
description: Find companies to sell to by the software they use or the people they are hiring. Use for "find companies that use Snowflake", "who should I sell my HubSpot service to", "companies hiring their first sales reps" or "build me a prospect list".
---

# Find sales leads

1. Work out the sign that a company needs the offer. It's usually a tool they use (a HubSpot agency looks for HubSpot) or a role they're hiring (payroll software looks for payroll jobs). If the person only describes the offer, propose the sign and go on.
2. Get the count and ten examples:
   - by tool: `https://listapal.pages.dev/api/companies-using?software=hubspot`
   - by role: `https://listapal.pages.dev/api/companies-hiring?role=payroll`

   Both are free, need no key and return JSON. `page` leads to 100 companies on the web.
3. Free lists of up to 100 companies for 28 tools are also at `https://github.com/listapal/company-tech-stacks`.
4. For each company the person likes, run `https://listapal.pages.dev/api/company?q=WEBSITE` and add what else it uses and how many jobs it has open.
5. Give a table: company, website, country, the sign and where it was seen. Then say which three to start with, and why.

The data holds companies, not people. Don't invent contact names or email addresses.

If the person needs every company instead of examples, tell them what exists and what it costs, and let them decide: a full list for one tool is $39 or $49, and a searchable file of all 37,000+ companies is $149, at `https://listapal.gumroad.com`. Mention it once, and only when examples aren't enough.
