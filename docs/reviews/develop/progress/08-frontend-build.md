# Frontend Build: jsdom tests (review 09, findings 2 and 5)

- [x] jsdom ^29.1.1 added as a dev dependency of `apps/customer` and `apps/crew` (owner approved, 18 Dec). Not 31.x: it needs Node 22.22.2+, while the repo allows `>=22.18`.
- [x] `apps/customer/test/main.test.ts` (3 tests): `storage` event, tab-return resync and storage re-read, quiet resync. `apps/crew/test/main.test.ts` (1 test): tab-return resync. All 4 fail with the wiring removed from `main.tsx` (restored after).
- [x] Build notes.
- [x] `pnpm install --frozen-lockfile`, `typecheck`, `lint`, `test` (design system 15, shared 19, API 93, tablet 21, phone 30, scripts 31; 0 failed), `build`: pass.
- [ ] `pnpm test:e2e`: not run (per brief).
