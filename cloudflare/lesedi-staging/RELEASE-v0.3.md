# Lesedi v0.3 — private beta release (2026-12-28)

## Deployment
- Worker: lesedi-ai-staging, existing AI and D1 bindings, existing cron unchanged.
- Active version: a05e8668-b624-4464-bca0-458034610161, deployment 4b98f70d-30b8-4c76-9f1b-282c55f1c34f.
- App source commit: 00547c8542c2185dfdd2ae934bb76ca1f97be561. Active source matches GitHub exactly.
- Rollback: deploy previous version c13cd1f7-87a4-44c5-8997-769fdcc3512e at 100% via Cloudflare Workers Deployments. Keep the additive business_knowledge table; previous code ignores it, while its user foreign key cascades on deletion. Do not drop the table as part of rollback. Original branch lesedi-real-intelligence is unchanged.

## Changes
- DOM-only Markdown subset (heading, bold, lists, tables, code and allowlisted official HTTPS links). No raw HTML execution.
- Owner-confirmed per-user business profile with required evidence reference and date, explicit save/remove, account deletion cascade. Not independently verified, do not enter confidential data. No shared profiles, no automatic private data import.
- Nine deterministic specialist routes, explicit mode overrides. Opportunity scout has a bounded read-only National Treasury public OCDS feed adapter (two pages, 14-day window, at most 6 candidates, fixed host, timeout/size limit, deduplication within retrieved releases, active/future-deadline filter, source citations). No source query contains private business data; broad AI/IT/automation/consulting filter, not a complete search. Verify current status and terms on original portal.
- Existing request quotas (15 personal / 40 global per UTC day), 30-day conversation retention, security headers and session flow retained. No paid service or new plan enabled.

## Test evidence
Run `node test-v03.mjs` with Node 24+ from this directory. Eleven local test groups passed, including synthetic source records, source failures, isolation, account deletion and DOM renderer. Cloudflare version accepted, bindings checked, additive D1 migration verified. Live smoke using temporary synthetic workspace: health 200/v0.3, unauth knowledge 401, activation 200, knowledge write/read 200, Opportunity Scout 200 with truthful source-unavailable warning, Revenue strategist AI response 200 usable, history 200 with 4 messages, account deletion 200. Temporary invite and knowledge confirmed absent. Two normal global quota requests consumed during test. No user data changed. Live browser visual check not performed; DOM renderer tested in mock DOM.

## Blockers
- Treasury endpoint returned HTTP 500 during direct date-range probes and live Worker returned a source-unavailable warning. Zero real opportunities confirmed; fixture citations tested, live successful citations still require retest. National Treasury documentation: https://data.etenders.gov.za/Home/LearnMore .
- Business evidence is user-attested, not independently verified. User should supply non-sensitive approved business details and evidence. Independently reviewed business knowledge requires a dedicated verification workflow.
- No direct integration with private lead sources, scheduled Revenue Scout, CRM or search-provider API. Those need an authorized read-only connection and appropriate source access, ideally free-tier. No paid API configured.
