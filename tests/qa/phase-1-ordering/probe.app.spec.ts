// Is each built app reachable? The other "(app)" checks need both (tests/qa/README.md, QA_BASE_URL).
// Source: docs/build/phase-1-ordering-frontend.md "Run" (phone 5173, tablet 5174).
import { test, expect } from '@playwright/test';

test.describe('stack probe (app)', () => {
  // Only the dev servers are required. The preview ports (4173, 4174) were probed once, on 18 Dec, to
  // see whether built apps were up (they were not: run 2026-12-18_123143).
  for (const url of ['http://localhost:5173/', 'http://localhost:5174/']) {
    test(`reachable: ${url}`, async ({ request }) => {
      let result = 'unreachable';
      try {
        const res = await request.get(url, { timeout: 3000 });
        result = `HTTP ${res.status()} ${(await res.text()).match(/<title>[^<]*<\/title>/)?.[0] ?? ''}`;
      } catch (e) {
        result = String(e).split('\n')[0];
      }
      console.log(`PROBE ${url} ${result}`);
      expect.soft(result).toContain('HTTP 200');
    });
  }
});
