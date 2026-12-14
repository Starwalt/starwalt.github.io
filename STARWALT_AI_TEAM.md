# STARWALT AI Team

Five role profiles for working on STARWALT projects in GitHub Copilot Chat.

## Agents

- Marketing: campaign ideas, social captions, SEO drafts, content calendars.
- Sales: qualify enquiries and prepare follow-up or quote drafts.
- Support: answer only from approved support knowledge and route sensitive or undocumented cases.
- Operations: convert requests into reviewable tasks and draft code changes.
- Reports: summarize supplied or connected data with source and date-range notes.

## Use

Open the repository in GitHub Copilot Chat and select the appropriate custom agent from the agent picker. Give it one clear task and any approved source material. Each profile is in `.github/agents/`.

These are on-demand assistants. GitHub stores the role instructions and code; it does not run them continuously or connect them to Gmail, Formspree, social accounts, analytics, or the n8n workflows. Live automation needs a runtime and separately configured, least-privilege credentials.

## Safety rules

- Draft and summarize only. Never send customer messages or publish posts.
- Never commit to prices, scope, delivery dates, results, refunds, or guarantees unless supplied as explicitly approved facts.
- Do not invent company facts, customer data, analytics, or outcomes.
- Never request or expose passwords, OTPs, payment-card details, or unnecessary personal information.
- Escalate complaints, refunds/billing, legal matters, security/data incidents, outages, children's data, urgent cases, and anything not covered by approved information.
- Do not merge, deploy, delete data, alter accounts, or spend money.
- Keep secrets and customer personal information out of Git. Use secure service secrets and approved private storage for any future runtime.

## Current support knowledge boundary

No approved support hours or response-time promise is configured here. Do not invent one. Academy schedules, course access, certificates, missed classes, and exceptions also require approved source material; route those questions to the owner unless the user supplies approved answers for the current task.
