# Owner's messages

The owner's messages to the Chief of Staff, verbatim, Phase 1; updated in batches before each commit. Times are New York time.

## 1. 2026-12-17 22:33

~~~text
The branch phase-1/kickoff is committed and pushed (048d7fb). There's no PR yet. It also noticed there's no app code yet and the root package is still named agent-sdlc-template.
Tech stack (the Architect records it as ADR 0001)
    1. Two web apps in React 18, TypeScript and Vite. The phone app installs as a PWA and the tablet runs full screen in the browser. These match Roast's React bundle and are easy to test with Playwright.
    2. The apps go in apps/customer and apps/crew, sharing packages/design-system and packages/shared.
    3. The API is Node 22, Fastify and TypeScript, with live updates over WebSockets. Each app catches up on missed changes after it reconnects.
    4. Storage is PostgreSQL through Drizzle, run in Docker. Every record has a store ID so more stores fit later.
    5. Phase 1 runs only on your machine and in CI. The Architect names a host (Fly.io or Render) and writes a deploy checklist, and you deploy.
Folders. You edit .claude/hooks/layout.json yourself, because the Build agents can't.
    1. Frontend gets the design system and both apps. Backend gets the API, the shared package, scripts, CI and the root config files. e2e/ stays with the Test Author.
Product scope
7. Use Panera bread Menu to start with.
8. Guest checkout with a first name and a mobile number. No accounts.
9. Pickup as soon as possible only, fixed store hours, NYC sales tax of 8.875%, no tips.
10. Orders go Received, In progress, Ready, Picked up. The crew can cancel with a reason. The customer can't cancel once the order is placed.
11. The crew can mark items or single options (such as no guac) unavailable and turn them back on. A cart with an unavailable item is flagged before checkout.
12. Mock card payment with one test card that always succeeds and one that always declines. It sits behind a PaymentProvider interface for Phase 2. No Apple Pay or Google Pay.
13. Order status shows live on screen only. No SMS or push.
14. The crew tablet unlocks with staff account with PIN. Each staff assigned to a store 
15. The phone app targets iOS Safari and Android Chrome. The tablet targets a landscape iPad or Android tablet. Both get the Oat and Espresso themes, and the PNG wordmark for now.
16. Targets: a change shows on the other app within 2 seconds, apps resync within 5 seconds of reconnecting, WCAG 2.2 AA, English and USD only. Orders are kept 90 days, and phone numbers are masked on the tablet after pickup.
How it runs
17. You approve at three points: after the requirements, after the designs and architecture, and at the release go/no-go. Commit each tasks but There's one PR per phase for you to merge, at most two agents run at a time, and the release is v0.1.0. Is there a deadline? 12/23/26
18. The Architect keeps docs/architecture/playbook.md as the reusable playbook for Phases 2 to 4. The root package gets renamed to level-eat.
After you answer and edit layout.json, the order is: architecture decisions, then requirements (your approval), then UX and UI designs (your approval), then backend first, then frontend and tests side by side, then review, QA and release.
~~~

## 2. 2026-12-17 22:45

~~~text
1. demo
2.maintain the holiday table and hours should be configurable
3.Create a menu item and  ingredients table, filled with sample data for now
4.default
5.default
~~~

## 3. 2026-12-17 22:48

~~~text
Store the assigned agent tasks in the repo fro tracking the work
~~~

## 4. 2026-12-17 22:53

~~~text
go with the recommended answers
~~~

## 5. 2026-12-17 22:55

~~~text
go with Render and save layout.json
~~~

## 6. 2026-12-17 22:59

~~~text
go with architect recommendation
~~~

## 7. 2026-12-17 23:10

~~~text
Chief-of-staff should  remember to keep track of the sub agent assignements in to the log file
~~~

## 8. 2026-12-17 23:15

~~~text
yes, use all four recommended answers
~~~

## 9. 2026-12-17 23:16

~~~text
sub agent's inputs are not logged
~~~

## 10. 2026-12-17 23:19

~~~text
log my messages to you also
~~~

## 11. 2026-12-17 23:31

~~~text
approve
~~~

## 12. 2026-12-18 07:58

~~~text
approve the designs and architecture, start the backend
~~~

## 13. 2026-12-18 08:01

~~~text
can you create a PR before staring the backend build
~~~

## 14. 2026-12-18 08:04

~~~text
kill all the ports
~~~

## 15. 2026-12-18 08:40

~~~text
2
~~~

## 16. 2026-12-18 08:42

~~~text
done, node 22 is default and the database is running
~~~

## 17. 2026-12-18 08:45

~~~text
Remember to create a PR for every SDLC cycle
~~~

## 18. 2026-12-18 08:49

~~~text
I would like to have 1 PR per SDLC Phase, What is the draw back on this approach?
~~~

## 19. 2026-12-18 08:50

~~~text
yes, three PRs from Phase 2, keep PR #1
~~~

## 20. 2026-12-18 08:56

~~~text
Could you update the PR Rule in the agent or hooks
~~~

## 21. 2026-12-18 08:59

~~~text
Could you also update the Chief of Staff agent with my all previous requests, list all and confirm before you add them
~~~

## 22. 2026-12-18 09:02

~~~text
yes, add all six rules to the Chief of Staff agent
~~~

## 23. 2026-12-18 09:14

~~~text
Resume from docs/plan/handoff.md
~~~

## 24. 2026-12-18

~~~text
Yes, keep @types/react and @types/react-dom, and add jsdom
~~~

## 25. 2026-12-18

~~~text
yes, the dashboard work is mine, keep it out of PR #1
~~~

## 26. 2026-12-18

~~~text
Create a seperate PR #2 followed by PR#1
~~~

## 27. 2026-12-18

~~~text
yes, open the new PR after the release reviewer says GO
~~~
