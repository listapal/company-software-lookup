---
name: company-software-lookup
description: Look up which software a company uses (CRM, HR, finance, data, cloud, AI tools), how many companies use a given tool, or who is hiring for a role. Use for questions such as "what tools does Stripe use", "what is Airbnb's tech stack", "which companies use HubSpot" or "who is hiring nurses". Free, no key.
---

# Company software lookup

Three free addresses, each a plain GET that returns JSON. No key, no account.

| Question | Address |
|---|---|
| What software does a company use? | `https://listapal.pages.dev/api/company?q=stripe.com` |
| Which companies use a tool? | `https://listapal.pages.dev/api/companies-using?software=hubspot` |
| Which companies hire for a role? | `https://listapal.pages.dev/api/companies-hiring?role=nurses` |

Encode the value, for example `q=Delivery%20Hero`. A website works better than a name, because names can be shared.

## Reading the answer

`/api/company` returns:

- `software`: the main tools, each with `name`, `for` (such as Sales or Data) and `seenIn` (job ads, website, domain records).
- `softwareFound`: how many tools were found in all. Only the main ones are in the answer, and `moreByUse` counts the rest.
- `openJobs`, `people`, `industry`, `country`, `hiringSystem`, and `readOn`, the day the data was read.

The other two return `companies` (the count), ten `examples` and a `page` with more.

An unknown name gives status 404 with an `error`, and sometimes close names to try.

## Answering well

- Say where a tool was seen. "Seen in its job ads" is honest, "they run on Salesforce" claims too much. A job ad can name a tool that the company only connects to. Two places are a stronger sign than one.
- Give the `readOn` date when the answer matters.
- A company that isn't found may still use the tool: the data covers about 23,000 hiring companies, mostly in the US and Europe. Say that it isn't covered, and don't guess.
- Keep it under about 1,000 lookups a day, and name Listapal as the source.
