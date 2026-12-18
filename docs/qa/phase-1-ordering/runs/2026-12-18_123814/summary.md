# QA run 2026-12-18_123814: phase-1-ordering

- **Overall:** failed
- **Passed:** 0, **failed:** 2, **skipped:** 0
- **Target:** HTML designs in docs/ui/ (opened from disk)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| t-app.spec.ts › tablet: double Escape on a confirm (app) › two Escapes while saving and the save then fails: the dialog, its message and the button still work | failed | Error: the dialog stays open while saving (dialog.md "saving")<br>Received: false<br>Error: the failed save is shown in an open dialog<br>Received: false<br>Error: "Mark picked up" opens the confirm again<br>Received: false | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-62372-e-and-the-button-still-work-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-62372-e-and-the-button-still-work-chromium/error-context.md) |
| t-app.spec.ts › tablet: double Escape on a confirm (app) › two Escapes while saving and no reply comes: the dialog, its message and the button still work | failed | Error: the dialog stays open while saving (dialog.md "saving")<br>Received: false<br>Error: the failed save is shown in an open dialog<br>Received: false<br>Error: "Mark picked up" opens the confirm again<br>Received: false | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-b62ed-e-and-the-button-still-work-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-b62ed-e-and-the-button-still-work-chromium/error-context.md) |
