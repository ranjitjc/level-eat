# Architect report: host, API folder and tunnel limit

Date: 2026-12-17 · Branch: phase-1/kickoff · Author: Architect agent · Responds to `docs/reviews/design/05-architect-owner-decisions.md` (open items 1, 2 and 3) and the owner's answers passed through the Chief of Staff.

## 1. Status

- ADR 0001 (Phase 1 tech stack): **Proposed**, revised 2026-12-17. Not Accepted. The Architect did not approve it.
- ADR 0002 (Phase 1 hosting): **Proposed**, revised 2026-12-17. Host now decided (Render). Not Accepted. Accepting it still needs the Code Reviewer's review and the owner's account step.
- ADR 0003: not changed in this run.
- Files changed: only under `docs/adr/`, `docs/architecture/` and `docs/reviews/design/`. `layout.json`, `docs/design-system/` and production code were not touched.

## 2. Owner decisions recorded

| # | Decision (owner) | File | Section changed |
| --- | --- | --- | --- |
| 1 | Host: Render. "Pending" mark removed; owner decision stated. Region and free-tier checks kept as open checks for the decision day. | `docs/adr/0002-phase-1-hosting.md` | Status line (host decided by owner; region and free-tier checks open); Decision (heading now "Host: Render, decided by the owner"; "If the owner chooses Render" replaced; region line now "as recommended"); Latency bullet (marked "Open check"); Options considered, Render row ("decided by the owner, 2026-12-17"); Risks, price/free-tier bullet ("Open check"); Revisit line (Fly.io case now means a superseding ADR) |
| 1 | Same | `docs/architecture/deploy-checklist.md` | Header (Host: Render, decided by owner); "Before you start" first item (owner has Render account and cost; ADR 0002 Accepted); "Accounts and regions" new open-check item for region and latency |
| 1 | Same | `docs/architecture/system-overview.md` | "The parts" table, Hosting row ("Render, decided by the owner") |
| 1 | Same | `docs/adr/README.md` | Row 0002 title ("Render, decided by the owner"). Status still Proposed. |
| 2 | API folder `apps/api`. "Pending" mark removed. | `docs/adr/0001-phase-1-tech-stack.md` | Status line (cites this report); Decision table, API row ("owner decided, 2026-12-17"); Folder layout (pending text replaced by the decision). `.claude/hooks/layout.json` already lists `apps/api/` (owner edit, not touched here). |
| 3 | Tunnel time limit: 2 hours maximum per session. | `docs/adr/0001-phase-1-tech-stack.md` | Security and privacy, "Phone testing", Time-limited bullet ("2 hours maximum per session, owner decision, 2026-12-17") |
| 3 | Same | `docs/architecture/deploy-checklist.md` | "Phone test on the developer's machine", open-the-tunnel item (2 hours maximum per session, owner decision) |
| 3 | Same | `docs/architecture/system-overview.md` | "Running it locally" paragraph (2-hour limit stated) |

## 3. Pending owner approval (recommendations named)

Each item is marked **Pending owner approval** in the files listed. Nothing is approved on the owner's behalf.

1. **PWA plugin package (customer app).** Recommended: `vite-plugin-pwa`, the Vite PWA plugin. It is the approved "PWA plugin" category from the owner's list.
   - File: `docs/adr/0001-phase-1-tech-stack.md`, decision table (Customer phone app row) and Supporting choices ("PWA plugin" bullet). Also Risks, "Library approvals" (now "Pending owner approval: the PWA plugin's package, recommended `vite-plugin-pwa`").
   - Effect: Build adds it to `apps/customer/package.json` only after the owner approves.

2. **Tunnel tool (phone testing).** Recommended: Cloudflare Tunnel (`cloudflared`) with Cloudflare Access.
   - Access control: Cloudflare Access admits only listed tester emails or devices, so there is no open URL. It needs a Cloudflare account and a domain on Cloudflare. Quick tunnels (no account) have no access control and are not allowed.
   - Cost: the Cloudflare Zero Trust free plan covers teams under 50 users, per Cloudflare's plan page (`https://www.cloudflare.com/plans/sase-zero-trust.md`, searched 2026-12-17). Check current terms on the day, because they change.
   - Files: `docs/adr/0001-phase-1-tech-stack.md`, Risks ("Local phone testing") and Security and privacy ("Phone testing" tool bullet, which also says the Access session length is set to match the 2-hour limit). `docs/architecture/deploy-checklist.md`, "Phone test on the developer's machine" (tool item). `docs/architecture/system-overview.md`, "Running it locally" (named as pending).
   - Open detail for Build or the owner: confirm on the day that Cloudflare Access can set a 2-hour session length on the free plan. This was not verified.

## 4. Still open (unchanged)

- ADR 0002 open checks for the decision day: Render region list and measured latency; Render plan names, prices and free-tier terms (date checked to be recorded in the checklist); backup retention against the 90-day rule (open question 6 in ADR 0002).
- From report 05, unchanged here: how the Roast bundle gets React (Design Systems); retention wording for Requirements; requirements findings 13, 15, 9 (UX) and 20 to 21.

## 5. Notes for the Code Reviewer

- ADR 0002 has a host decision but stays Proposed. Its Acceptance needs the Code Reviewer and the owner's account step.
- The tunnel tool recommendation is in the ADR text as "Pending owner approval". It is not a decision. The Security and privacy rules (time limit, access control, test data only, shutdown) are unchanged and stay as approved in report 05.
- The 2-hour limit is recorded as the owner's decision in ADR 0001 and the checklist.

## 6. What Build must do differently

- Folder: use `apps/api` for the API. `layout.json` already lists `apps/api/` for backend-build.
- Deploy: no host set-up yet. When the owner creates the Render account, follow `docs/architecture/deploy-checklist.md`, with the region and free-tier checks run on the day.
- Phone testing: do not start any tunnel until the owner approves the tool. When approved, keep the 2-hour limit and shut down after each session.
- PWA plugin: do not add a package until the owner approves the name. Recommended `vite-plugin-pwa`.

## 7. Open questions

1. **Owner: PWA plugin package.** Recommended answer: `vite-plugin-pwa`. Why it matters: it is the package Build adds to `apps/customer/package.json`. Owner: the user.
2. **Owner: tunnel tool.** Recommended answer: Cloudflare Tunnel (`cloudflared`) with Cloudflare Access. Why it matters: it needs a Cloudflare account and a domain, and it sets the access rules for testers. Owner: the user.
3. **Owner: Cloudflare account and domain.** Only if question 2 is approved. Recommended answer: create a Cloudflare account with two-factor sign-in and use a domain the owner controls. Owner: the user.
4. **Owner: Render account.** Recommended answer: create it with two-factor sign-in, in the US East (Virginia) region, after accepting the monthly cost. Owner: the user.
5. **Requirements or Build: check the Access session length.** Recommended answer: confirm on the day that the free plan can set a 2-hour session length, and fall back to a manual stop if it cannot. Owner: Build (phone-test steps), with the user's decision if the fallback changes the rule.
