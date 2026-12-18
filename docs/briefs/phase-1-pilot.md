# Phase 1 brief: LEVEL eat ordering pilot

**From:** Ranjit (product owner) · **Date:** 17 December 2026 · **For:** the Chief of Staff

## Goal

Ship a **working pilot** of LEVEL eat's ordering system for **one store in New York, USA**. LEVEL eat is a fast food restaurant with a build-your-own, assembly-line style of ordering.

Two apps are built in parallel and must stay in sync:

1. **Customer phone app.** Browse the menu, build and customize an order, place it for pickup, and follow its status until it's ready.
2. **Crew counter tablet.** See incoming orders as they arrive, move each through its stages (for example received, in progress, ready, picked up), and mark items unavailable so the phone app stops offering them.

A change on either side shows on the other within a few seconds, with no refresh.

## In scope for Phase 1

- Menu with categories, items, options and prices, managed from seed data.
- Order flow on the phone and order queue on the tablet, synced in real time.
- **Payment is mocked.** The checkout looks and behaves like a real payment step but charges nothing. Keep it behind an interface that Phase 2 replaces.
- Branding from the Roast design system in `docs/briefs/brand/roast/`.
- Tests that prove the two apps stay in sync, run by the agents in CI.

## Out of scope (later phases)

| Phase | Scope |
| --- | --- |
| 2 | Real payments, replacing the Phase 1 mock |
| 3 | POS integration |
| 4 | Delivery app integrations |

Design Phase 1 so these can be added without a rewrite, but build none of them now.

## The playbook

Run the team's life cycle in this repo (`CLAUDE.md`, `README.md`): Define, Design, Develop, Review, Release. The way the agents split, build and test the phone and tablet apps in parallel is the playbook; record it as you go so Phases 2 to 4 reuse it.

## Open for the Chief of Staff to ask

Ask Ranjit in one batch, each with a recommended answer: the tech stack (phone app, tablet app, API, real-time sync, hosting), the Build agents' folders in `.claude/hooks/layout.json`, and anything else that would change the plan.
