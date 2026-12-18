# Alert (`rs-alert`)

**For** a notice or banner that needs attention. **Not for** a single field's error (Input, ChoiceGroup) or a status word (Badge).

**Anatomy:** icon, title, optional body lines, optional action (a secondary `md` Button). In order: title, body lines, action.

**Tones:** `info` (reconnecting, placing, plain notices), `success` (added, saved, ready), `warning` (offline, unconfirmed, flagged, stale, sound off), `danger` (declined, failed, cancelled).

**Placement:** `inline` (next to what it is about) or `banner` (first thing under the TopBar; stays while the condition lasts). Same look; no new styling.

**States:** shown or removed. No timed auto-dismiss for errors or warnings. A success notice stays until the next action or screen change, unless the UX says longer (the sign-in name after setup).

**Tokens:** `--*-soft` fill, matching colour for icon and title, `--ink` text, `--radius-lg`, `--space-4`.

**Accessibility:** announcements come from the persistent live region ([states pattern](../patterns/states-and-messages.md)), because a newly inserted `role="status"` is often not read. So in the apps the Alert takes `role="alert"` only for `danger` and otherwise no role (change from Roast). An Alert that receives focus gets `tabindex="-1"`.

**Content**
- The copy key's sentence goes in the title (semibold, tone colour).
- A body line is allowed only when it is its own copy key or contract string (cancel reason, payment line, sign-in name). One line per string, `--text-body` regular in `--ink` (change from Roast's 14px). Never write one or split a sentence to make one.
- A long explanation of two sentences or more, under an `h1` that already names the situation (`p.unsure.body`), is a body line with no title.

**Reflow:** text wraps inside the Alert at 200% text and at 320px wide. No `rem` minimum width on the text column; the action wraps below if it has to.

**Do** stack at most two banners, connection first. **Don't** make the whole Alert clickable (use a List link row).
