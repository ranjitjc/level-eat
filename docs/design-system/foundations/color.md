# Colour and contrast

Roles are in `tokens.css`. Rules:

- `--roast` is for the primary button. `--gold` is decoration only (about 2.3:1 on Oat); anything that must be seen uses `--gold-ink`.
- Status is always a word or an icon plus words, never colour alone. Selection is a mark plus weight plus fill.
- `--line` is decorative. A control's edge is `--line-strong`.
- No gradients, coloured side stripes or emoji.

**Theme:** the app sets `data-theme` on `<html>` from the device's `prefers-color-scheme` and follows changes; Oat is the fallback. No in-app switch (there is no copy for one).

## Contrast

Calculated by hand from the token values with the WCAG formula (rounded, about ±0.05). QA should confirm with a tool. All required pairs pass.

### Text (needs 4.5:1)

| Pair | Oat | Espresso |
| --- | --- | --- |
| `ink` on surface / raised / sunken / selected | 14.4 / 15.9 / 12.9 / 12.6 | 15.1 / 13.9 / 15.9 / 11.3 |
| `ink-muted` on surface / raised / sunken / selected | 6.3 / 6.9 / 5.6 / 5.5 | 7.8 / 7.1 / 8.2 / 5.8 |
| `gold-ink` on surface / raised / gold-soft | 5.5 / 6.1 / 5.0 | 9.6 / 8.8 / 7.1 |
| `success` on surface / raised / success-soft | 5.3 / 5.8 / 4.9 | 9.3 / 8.5 / 7.0 |
| `warning` on surface / raised / warning-soft | 5.7 / 6.3 / 5.2 | 9.0 / 8.2 / 6.9 |
| `danger` on surface / raised / danger-soft | 5.7 / 6.3 / 5.0 | 8.1 / 7.4 / 6.9 |
| `info` on surface / raised / info-soft | 6.0 / 6.6 / 5.5 | 8.8 / 8.1 / 7.4 |
| `ink` on any `-soft` status fill | 12.7 or more | 11.4 or more |

### Controls (text 4.5:1; edges and marks 3:1)

| Control | Oat | Espresso |
| --- | --- | --- |
| Primary button label (`on-roast` on roast / hover) | 9.0 / 11.4 | 5.7 / 7.3 |
| Primary keyline (`gold` against roast / hover) | 3.6 / 4.6 | 3.2 / 4.1 |
| Secondary button and input label (`ink` on raised) | 15.9 | 13.9 |
| Quiet button (`ink` on surface / gold-soft hover) | 14.4 / 13.0 | 15.1 / 11.3 |
| Disabled button text (`ink-muted` on sunken) | 5.6 | 8.2 |
| Control border `line-strong` on surface / raised / selected | 3.9 / 4.3 / 3.4 | 4.1 / 3.7 / 3.0 |
| Error input border (`danger` on raised) | 6.3 | 7.4 |
| Focus ring on surface / raised / sunken / selected | 5.2 / 5.7 / 4.6 / 4.5 | 9.6 / 8.8 / 10.1 / 7.2 |
| Check mark and active tab (`gold-ink` on raised / selected) | 6.1 / 4.8 | 8.8 / 7.2 |

Notes:
- Espresso `line-strong` on `selected` is only just 3:1. Don't put it on any darker-contrast fill.
- Espresso primary fill against raised is 2.75:1. The label (5.7:1) and keyline (8.8:1 against raised) identify the button, so it passes; never remove the keyline.
