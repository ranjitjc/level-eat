# 8. Traceability (demo path)

Every row marked (demo) in the requirements. "No screen" rows are behaviour the user does not see; the contract rule is listed where there is one.

| Requirement | Screen, state or rule |
| --- | --- |
| FR-MENU-01 | P-MENU Loaded |
| FR-MENU-02 | No screen: seed data feeds P-MENU, P-ITEM |
| FR-MENU-03 | P-ITEM Default, Group full, Missing choice; R-GROUP |
| FR-MENU-04 | P-ITEM Bread swap, Missing choice; R-GROUP |
| FR-MENU-05 | P-ITEM Price update; R-PRICE |
| FR-MENU-06 | No screen: seed data |
| FR-MENU-07 | P-ITEM Missing choice |
| FR-CART-01 | P-CART Filled |
| FR-CART-05 | P-CART Filled; R-TAX |
| FR-CHK-01 | P-PAY Default (no account) |
| FR-CHK-02 | P-PAY Field errors; R-NAME |
| FR-CHK-03 | P-PAY Field errors; R-PHONE |
| FR-CHK-04 | P-PAY `p.pay.pickup` |
| FR-CHK-05, 06 | P-CART totals; R-TAX |
| FR-CHK-09 | P-CART Rejected at payment |
| FR-CHK-10 | P-ORDER number; R-NUM |
| FR-CHK-11 | P-ORDER Received |
| FR-PAY-01 | P-PAY |
| FR-PAY-02 | P-PAY Success; R-CARDS |
| FR-PAY-07 | No screen: Architect and Build |
| FR-PAY-10 | P-PAY fields |
| FR-ORDER-01, 02 | ST-1 to ST-5; P-ORDER states |
| FR-ORDER-03 | T-QUEUE buttons; "Allowed changes" |
| FR-ORDER-04 | P-ORDER status states |
| FR-QUEUE-01 | T-QUEUE New order |
| FR-QUEUE-02 | T-QUEUE Filled; R-QUEUE |
| FR-QUEUE-03, 08 | T-QUEUE order contents |
| FR-QUEUE-06 | T-QUEUE Moved |
| FR-QUEUE-09 | T-PICKUP Success (order and number leave the screen); R-MASK |
| FR-QUEUE-12 | T-PICKUP |
| FR-AVAIL-01, 03 | T-SOLDOUT |
| FR-AVAIL-04 | P-MENU Item sold out; P-ITEM sold-out states |
| FR-AUTH-01 | T-SIGNIN |
| FR-AUTH-02 | T-SIGNIN to T-QUEUE (own store); R-SCOPE |
| FR-AUTH-05, 06, 07 | T-SETUP |
| FR-APP-02 | All tablet screens; `t.rotate` |
| NFR-SYNC-01 | T-QUEUE New order |
| NFR-SYNC-02 | P-ORDER status states |
| NFR-SYNC-03 | P-MENU, P-ITEM, P-CART sold-out states |
| NFR-SEC-01, 02 | P-ORDER Not found; R-SCOPE |
| NFR-SEC-03, 04 | T-SIGNIN Expired; R-SCOPE |
| NFR-SEC-06 | T-SIGNIN: digits hidden, never shown back |
| NFR-SEC-07 | R-CARDMEM |
| NFR-PRIV-01 | P-PAY asks only first name and mobile number (plus card, not kept) |
| NFR-DATA-06, NFR-EXT-01 to 04, NFR-OPS-01 | No screen: Architect and Build |

## Also designed (not marked demo, asked for in the brief)

Cart change, quantity, remove (FR-CART-02 to 04); sold-out flags (FR-CART-07, 08; FR-AVAIL-02, 05, 06); decline and lost reply (FR-PAY-03 to 06, FR-CHK-12 to 23); price change (FR-CHK-08); cancel (FR-ORDER-07 to 09, FR-QUEUE-10, 13); connection states (NFR-REL-01, 02); PIN lock (FR-AUTH-03); sign-out and expiry (FR-AUTH-11, 12); new mark and sound (FR-QUEUE-04, 05).
