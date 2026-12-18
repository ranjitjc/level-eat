# Changelog

All notable changes to LEVEL eat are listed here, in the [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) shape. Versions follow [Semantic Versioning](https://semver.org/).

## [0.1.0] - 2026-12-18

First release: the Phase 1 pilot for one store in New York. **Payment is mocked: nothing is charged.** Details and known issues: [release notes](docs/releases/0.1.0.md).

Pull request #1 carried only the earlier documents. The code below reaches `main` through a new pull request from `phase-1/kickoff`; its number is not known yet.

### Added

- Phone app: browse the menu, build and customize items, keep a cart with New York tax, place an order for pickup and follow its status.
- Counter tablet: orders appear as they arrive; start, mark ready, mark picked up or cancel with a reason; mark items and ingredients sold out.
- The phone and the tablet stay in step in real time, and catch up after losing the connection.
- Safe ordering: a lost reply or a double tap makes one order, not two.
- API with a PostgreSQL database, a sample menu, sample store hours and operator commands.
- Design system 0.1.2 in code, built from the Roast brand.
- End-to-end tests, unit tests and QA checks.

### Security

- Staff sign-in by name and PIN, with account lockout, rate limits and a one-time setup code.
- PINs, codes, tokens, card details and phone numbers are kept out of the logs; the tablet shows only the last 4 digits after pickup; old order data is purged.

### Fixed

- Found and fixed in review and QA before this first release: confirm dialogs closing during a save, screen-reader announcements, page titles, focus after removing an item, and the keypad after too many sign-in tries.
- A test of the logs that could fail by chance.
