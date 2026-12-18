# 9. Assumptions and round 2

| # | Assumption | How to check |
| --- | --- | --- |
| UA1 | The user descriptions in section 1 | Watch 3 people do the demo tasks |
| UA2 | No quantity control on the item screen; quantity is set in the cart | Demo feedback |
| UA3 | Removing a cart line needs no confirm | Demo feedback |
| UA4 | A declined card empties all three card fields | Demo feedback |
| UA5 | Order numbers are short numbers that can be called out | Architect |
| UA6 | A wrong PIN does not show tries left | Owner |
| UA7 | An item whose required group has run out shows as sold out in the menu list, not only on its own screen | Owner |
| UA8 | Sign-in variant B only: the installer knows the seeded sign-in names and tells the manager, who tells the crew | Owner, before the demo |

## Round 2 (not designed here)

- Store hours: closed menu, next opening time, last-order rule (FR-STORE-01 to 07). Until then only `p.pay.closed` exists.
- Manager sets, resets and unlocks crew PINs (FR-AUTH-08, 09). Until then, only the manager account can sign in; other names show `t.signin.noPin`.
- Manager reset command wording (FR-AUTH-10).
- Today's finished orders with masked numbers (FR-QUEUE-07, 10).
- Add to home screen and install help, including iOS keeping separate storage (FR-APP-01).
- Themes and wordmark checks (FR-APP-03 to 05) belong to Design Systems; only alt text is set here.
