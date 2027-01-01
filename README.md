# Company software lookup

See which software a company uses: its CRM, HR, finance, data, cloud and AI tools. Free, no key, no account.

The data comes from the company itself: its job ads, its website and its public domain records. It covers about 23,000 hiring companies, mostly in the US and Europe, and holds no personal details.

**[Try it in your browser](https://listapal.pages.dev/company-software-lookup)**

## For AI assistants (MCP)

**[Add to Claude](https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Listapal&connectorUrl=https%3A%2F%2Flistapal.pages.dev%2Fmcp)**, **[add to Cursor](https://cursor.com/en/install-mcp?name=Listapal&config=eyJ1cmwiOiJodHRwczovL2xpc3RhcGFsLnBhZ2VzLmRldi9tY3AifQ%3D%3D)** or **[add to VS Code](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522listapal%2522%252C%2522type%2522%253A%2522http%2522%252C%2522url%2522%253A%2522https%253A%252F%252Flistapal.pages.dev%252Fmcp%2522%257D)** with one click.

In ChatGPT and other apps that take MCP servers, add this address as a connector:

```
https://listapal.pages.dev/mcp
```

In Claude Code:

```
claude mcp add --transport http listapal https://listapal.pages.dev/mcp
```

In Cursor and other apps with a settings file:

```json
{ "mcpServers": { "listapal": { "url": "https://listapal.pages.dev/mcp" } } }
```

| Tool | What it does |
|---|---|
| `look_up_company` | Software of one company, where each tool was seen, open jobs, size, industry and hiring system |
| `companies_using` | How many companies use a tool, with ten examples |
| `companies_hiring` | How many companies hire for a role, with ten examples and a job ad for each |

Then ask:

- What software does Airbnb use?
- Which companies use Snowflake?
- I have a call with HelloFresh tomorrow. Which tools do they work with?

## As skills for AI agents

Three skills that use the free lookup: **company-software-lookup**, **meeting-prep** for a sales call or an interview, and **find-sales-leads**.

In Claude Code:

```
/plugin install company-lookup --marketplace listapal/company-software-lookup
```

In Codex, Cursor, Gemini CLI, GitHub Copilot and others:

```
npx skills add listapal/company-software-lookup
```

## As an API

```
curl "https://listapal.pages.dev/api/company?q=stripe.com"
curl "https://listapal.pages.dev/api/companies-using?software=hubspot"
curl "https://listapal.pages.dev/api/companies-hiring?role=nurses"
```

You get JSON. Please stay under about 1,000 lookups a day, and name Listapal as the source.

## As a button on job ads

A small script that adds a **What software do they use?** button to job ads on Greenhouse, Lever, Ashby, Workable, SmartRecruiters and Rippling. Good before an interview or a sales call. Nothing is sent until you click.

1. Get [Tampermonkey](https://www.tampermonkey.net) or another userscript manager.
2. [Install the script](https://raw.githubusercontent.com/listapal/company-software-lookup/main/userscript/company-tools-on-job-ads.user.js).

## As a browser extension

Click the icon on a company's website, a job ad or a LinkedIn company page. It reads nothing until you click, and keeps nothing.

![The extension on a company's website](images/extension.png)

1. Download this project: **Code**, then **Download ZIP**, and unpack it.
2. Open `chrome://extensions` (or `edge://extensions`) and turn on **Developer mode**.
3. Click **Load unpacked** and choose the `extension` folder.

## How sure is it?

A job ad can name software that a company connects to, or uses for a client. That's why each tool says where it was seen. A tool seen in two places is the safest sign.

## All of it

The free lookup shows the main tools of each company. [Listapal Finder](https://listapal.pages.dev/finder) shows every tool with a link to the proof, and finds companies by the software they use, size, country and industry. It costs $149 once.

Free lists: [company-tech-stacks](https://github.com/listapal/company-tech-stacks) and [visa-sponsorship-jobs](https://github.com/listapal/visa-sponsorship-jobs)
