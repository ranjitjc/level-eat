# ProgressSteps (`le-steps`)

New (step 6; nothing in Roast shows a sequence). **For** Received, In progress, Ready, Picked up on P-ORDER. **Not for** Cancelled (hide it) or navigation.

**Anatomy:** ordered list; each step has a marker and its status word.

**States:** done (filled `--gold-ink` marker with check); current (same colour ring, word semibold); upcoming (`--line-strong` ring, word `--ink-muted`). Connectors are decorative `--line`.

**Layout:** vertical, so it fits at 320px and large text.

**Accessibility:** `<ol>`; current step has `aria-current="step"`; done steps include a visually hidden state only if UX provides the word (otherwise order plus current is enough). Not focusable, not live.

**Don't** animate it.
