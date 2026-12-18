# 1. Order statuses, actions and cancel reasons

## Statuses (FR-ORDER-01 to 03)

| ID | Code value | Label (both apps) | In tablet queue | Ends the order |
| --- | --- | --- | --- | --- |
| ST-1 | `received` | Received | yes | no |
| ST-2 | `in_progress` | In progress | yes | no |
| ST-3 | `ready` | Ready | yes | no |
| ST-4 | `picked_up` | Picked up | no | yes |
| ST-5 | `cancelled` | Cancelled | no | yes |

A new order is `received` (FR-ORDER-02).

## Allowed changes

Only staff change status. One step at a time, forward only, no undo. Anything else is refused.

| From | To | Tablet button | Confirm first |
| --- | --- | --- | --- |
| `received` | `in_progress` | Start order | no |
| `in_progress` | `ready` | Mark ready | no |
| `ready` | `picked_up` | Mark picked up | **yes** (FR-QUEUE-12) |
| `received`, `in_progress`, `ready` | `cancelled` | Cancel order | **yes**, with a reason (FR-QUEUE-13, FR-ORDER-08) |

- A change sent from an out-of-date status is rejected with the current status (FR-QUEUE-11).
- The customer cannot cancel (FR-ORDER-06).

## Cancel reasons (fixed list, in this order)

| ID | Code value | Tablet label | What the customer reads (`w.reason.<code>`) |
| --- | --- | --- | --- |
| CR-1 | `out_of_ingredient` | Out of an ingredient | We ran out of an ingredient. |
| CR-2 | `customer_asked` | Customer asked | You asked us to cancel it. |
| CR-3 | `not_collected` | Not collected | It was not picked up. |
| CR-4 | `store_closing` | Store closing | The store is closing. |
| CR-5 | `other` | Other | Ask at the counter for details. |

No reason is preselected. No free text.
