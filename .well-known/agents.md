# Minvaro for AI agents

> Minvaro is a set of public web data tools that run as Apify Actors: new jobs from company ATS boards, company hiring signals, brand name and domain availability checks, App Store and Google Play review insights. Every tool reads public pages only and needs no login to the target site.

## Three ways to call a tool

1. MCP (recommended for agents). Connect to the hosted Apify MCP server with the Minvaro tools pinned:
   `https://mcp.apify.com/?tools=minvaro/ats-jobs-radar,minvaro/company-hiring-signals,minvaro/brand-name-domain-finder,minvaro/app-store-review-insights,minvaro/google-play-review-insights,minvaro/shopify-price-monitor,minvaro/website-contact-enrichment`
   Authenticate with OAuth (the client opens Apify sign-in once) or the header `Authorization: Bearer <APIFY_TOKEN>`. Each tool is served as `minvaro--<tool-name>`. Registry entry: `io.github.minvaro-hq/minvaro-web-data`.
2. HTTP. `POST https://api.apify.com/v2/acts/minvaro~<tool-name>/run-sync-get-dataset-items?token=<APIFY_TOKEN>` with the tool input as the JSON body returns the result rows. OpenAPI specs: https://minvaro-hq.github.io/api/
3. No Apify account. Buy a prepaid, spend-capped Apify token at https://agi.apify.com (x402 on Base or Solana, MPP, card through a Stripe Shared Payment Token, or Skyfire; minimum USD 1; expires after 14 days), then use it as the Bearer token above. Or pay for one run over x402 on Base with `POST https://agi.apify.com/api-proxy/actors/minvaro~<tool-name>/runs?amount=1&currency=usd`. Read https://agi.apify.com/AGENTS.md before paying.

## Pick the tool

| Need | Tool | Main input | Priced event (USD) |
|---|---|---|---|
| Open or new jobs at named companies (Greenhouse, Lever, Ashby, Workable, Recruitee, SmartRecruiters, Rippling) | minvaro/ats-jobs-radar | `companies` | job 0.0015 |
| Hiring intent score per company for an account list | minvaro/company-hiring-signals | `companies` | company-analyzed 0.01, only for a company whose job board is found and read (no board, ambiguous match or unreachable board: free) |
| Brand name ideas and domain availability | minvaro/brand-name-domain-finder | `keywords` or `domains` | domain-checked 0.002 |
| App Store reviews and an insight report | minvaro/app-store-review-insights | `apps` | review 0.0001, insight-report 0.02 |
| Google Play reviews and an insight report | minvaro/google-play-review-insights | `appIds` | review 0.0001, insight-report 0.02 |

Prices read from the Apify API on 2026-12-18; the Store page of each tool (append `.md`) is the current source. shopify-price-monitor and website-contact-enrichment are not public yet.

## Rules that avoid wrong results

- Every tool runs with empty input: it then runs a small demo input. Send your own input for real work.
- `maxResults` (ats-jobs-radar) and `maxItems` (other tools) are a total for the whole run, shared by all inputs, not a limit per input. Raise it or split the run when you pass many companies or apps.
- Monitor mode (`onlyNewJobs`, `onlyNewReviews`) returns only rows not returned before for the same `monitorId`. Use one fixed `monitorId` per watchlist on a schedule.
- Cap the cost of a run with `maxTotalChargeUsd` in the run options.
- Results are rows in the run's default dataset. Over MCP, read them with `get-dataset-items` and the `datasetId` the tool returns.

## More

- llms.txt: https://minvaro-hq.github.io/llms.txt
- MCP setup page: https://minvaro-hq.github.io/mcp/
- Examples, Claude Code plugin, Gemini CLI extension and agent skills: https://github.com/minvaro-hq/minvaro-examples
- Support: minvaro.global@gmail.com or the Issues tab of each Actor on Apify.
