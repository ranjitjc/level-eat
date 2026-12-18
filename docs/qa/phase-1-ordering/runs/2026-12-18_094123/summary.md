# QA run 2026-12-18_094123: phase-1-ordering

- **Overall:** failed
- **Passed:** 0, **failed:** 4, **skipped:** 0
- **Target:** HTML designs in docs/ui/ (opened from disk)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| probe.app.spec.ts › stack probe (app) › reachable: http://localhost:5174/ | failed | Error: expect(received).toContain(expected) // indexOf | [error-context.md](artifacts/phase-1-ordering-probe.app-19b1a-chable-http-localhost-5174--chromium/error-context.md) |
| probe.app.spec.ts › stack probe (app) › reachable: http://localhost:5173/ | failed | Error: expect(received).toContain(expected) // indexOf | [error-context.md](artifacts/phase-1-ordering-probe.app-37ad6-chable-http-localhost-5173--chromium/error-context.md) |
| probe.app.spec.ts › stack probe (app) › reachable: http://localhost:4174/ | failed | Error: expect(received).toContain(expected) // indexOf | [error-context.md](artifacts/phase-1-ordering-probe.app-a93b6-chable-http-localhost-4174--chromium/error-context.md) |
| probe.app.spec.ts › stack probe (app) › reachable: http://localhost:4173/ | failed | Error: expect(received).toContain(expected) // indexOf | [error-context.md](artifacts/phase-1-ordering-probe.app-af9b8-chable-http-localhost-4173--chromium/error-context.md) |
