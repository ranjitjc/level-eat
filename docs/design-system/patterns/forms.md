# Forms and validation

- One column, Inputs `--space-4` apart, submit last (on phone, in the action bar, still tied to the form).
- Validate on submit. Show each error under its field, focus the first invalid one, keep what was typed. Clear a field's error when it is edited.
- A whole-form failure (declined, price changed, wrong code) is an Alert above the submit button, focus moved to it where UX says so.
- While sending: button busy, fields `readonly`.
- ChoiceGroup errors follow the same rules.
