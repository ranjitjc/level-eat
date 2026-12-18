# User stories: Phase 1 ordering pilot

Criteria that rest on a choice marked **[Qn]** change if the owner answers differently. **Demo path** lines name the criteria to build first (`README.md`, "Demo path"); stories without one come after.

## US-01 Browse the menu

Demo path: yes (criteria 1 and 2).

As a customer, I want to see the menu on my phone, so that I can decide what to order.

Links: FR-MENU-01, FR-MENU-02, FR-MENU-06, FR-APP-01, FR-APP-03, FR-APP-04, FR-APP-05, NFR-PERF-01, NFR-A11Y-01, NFR-A11Y-03, NFR-L10N-01, NFR-L10N-02, NFR-PLAT-01, NFR-PRIV-04

1. Given the seeded store, when I open the app, then each category shows its items with names and prices in USD.
2. Given the seed data, when it is loaded, then it holds at least 3 categories, 6 build-your-own items, 4 breads and 20 ingredients.
3. Given an iPhone or Android phone, when I use "add to home screen" or "install", then the app opens from its icon.
4. Given my device is set to dark, when I open the app, then it uses Espresso with the Espresso PNG wordmark; given light or no setting, then Oat with the Oat PNG wordmark.

## US-02 Build my item

Demo path: yes (criteria 1 to 4).

As a customer, I want to choose bread and ingredients, so that I get the food I want.

Links: FR-MENU-03, FR-MENU-04, FR-MENU-05, FR-MENU-07, FR-AVAIL-04, FR-AVAIL-05

1. Given a build-your-own item with no bread chosen, when I try to add it, then it is not added.
2. Given one bread is chosen, when I pick another, then only one bread stays selected.
3. Given an option priced at $1.50, when I select it, then the shown price rises by $1.50.
4. Given a group with a maximum of 3, when 3 are selected, then a fourth cannot be selected.
5. Given an unavailable option, when I open an item, then I cannot select it.
6. Given every bread is unavailable, when I open a build-your-own item, then it cannot be added.

## US-03 Manage my cart

Demo path: in part (several items in one cart, subtotal, tax and total; criterion 4).

As a customer, I want to review and change my cart, so that I pay for the right things.

Links: FR-CART-01, FR-CART-02, FR-CART-03, FR-CART-04, FR-CART-05, FR-CART-06, FR-CART-07, FR-CART-08, FR-CHK-05, FR-CHK-06, FR-CHK-07

1. Given two configured items, when I change one line's options and quantity, then that line and the totals update.
2. Given a line of quantity 10, when I try to add one more to it, then the quantity stays 10.
3. Given a line, when I remove it, then it leaves the cart and the totals.
4. Given a $12.00 subtotal, when I view the cart, then tax is $1.07, total is $13.07 and there is no tip field.
5. Given items in my cart, when I reload, then the cart is unchanged.
6. Given an ingredient in my cart is marked unavailable, when the change arrives, then the line is flagged by name and checkout cannot be submitted.
7. Given a flagged line, when I change or remove it, then the flag clears and checkout can be submitted.

## US-04 Know whether the store is taking orders

As a customer, I want to know if ordering is open, so that I do not order food nobody will make.

Links: FR-STORE-03, FR-STORE-04, FR-STORE-05

1. Given closing time is 21:00 New York time, when I submit at 20:44:59, then the order is accepted; at 20:45:00, then it is refused with no charge.
2. Given ordering is closed, when I open the app, then I see the menu, that ordering is closed and the next opening time.
3. Given my phone's clock or time zone is wrong, when I submit, then the server's New York time decides.

## US-05 Check out and pay as a guest

Demo path: yes (criteria 1 and 5).

As a customer, I want to order with just my name and number, so that I can order quickly.

Links: FR-CHK-01, FR-CHK-02, FR-CHK-03, FR-CHK-04, FR-CHK-08, FR-CHK-09, FR-CHK-10, FR-CHK-11, FR-PAY-01, FR-PAY-02, FR-PAY-03, FR-PAY-04, FR-PAY-05, FR-PAY-06, FR-PAY-08, FR-PAY-10, FR-PAY-11, FR-PAY-12, FR-PAY-13, FR-PAY-14, FR-ORDER-02, NFR-SEC-07, NFR-SEC-11, NFR-PRIV-01, NFR-PRIV-02

1. Given a valid cart, when I enter a first name, a US mobile number (for example `+1 (212) 555-0100`) and the success card with a future expiry and a 3-digit code, then an order is created as Received and I see its number, items and total, with no account or pickup time asked for.
2. Given a blank name, a 9-digit number, a 15-digit card number, a past expiry month or a 2-digit security code, when I submit, then no order is created and the field in error is identified.
3. Given the decline card or any other card number, when I submit, then no order is created, the cart, name and number are kept, and I can try again.
4. Given a price changed since I saw the total, when I submit, then nothing is charged and I am shown the new total.
5. Given an item became unavailable as I submitted, when the server receives the order, then the whole order is rejected, nothing is charged and the unavailable things are named.
6. Given the payment step, when I view it, then there is no Apple Pay or Google Pay, and the screen says why my number is collected and for how long.

## US-06 Retry without ordering twice

As a customer, I want a safe retry when my signal drops, so that I am neither charged twice nor left without my order.

Links: FR-CHK-12, FR-CHK-13, FR-CHK-14, FR-CHK-15, FR-CHK-16, FR-CHK-17, FR-CHK-18, FR-CHK-19, FR-CHK-20, FR-CHK-21, FR-CHK-22, FR-CHK-23, NFR-REL-02, NFR-SEC-12, NFR-SEC-13, NFR-PRIV-05

1. Given the server accepted my order but the reply was lost, when I retry, then exactly one order and one successful payment exist and my phone follows that order.
2. Given the same case, when I reload first, then my cart, name and number are still there, I am asked only for card details, and a retry gives the same result.
3. Given I tap the pay button twice, when both requests arrive, then one order exists.
4. Given 10 seconds have passed with no reply, when I look at the screen, then it says the outcome is unknown and offers a retry.
5. Given my order was accepted and since then the price changed, an item became unavailable or the last-order time passed, when I retry, then I get that order and nothing new is charged.
6. Given my order was accepted, when I retry with the decline card or any card number other than the success card, then I get that order and no payment is made.
7. Given the server never accepted the attempt, when I retry, then it is checked like a new order: a changed price, an unavailable item, a closed store or a declined card each stops it with no order and no charge.
8. Given an unresolved attempt, when I try to change the cart, name or number or to place another order, then I cannot until a retry gets a reply or the attempt is discarded after 24 hours.
9. Given an attempt unresolved for 24 hours, when I open the app, then it is discarded, I am told to check with the store, and I can order again.
10. Given an attempt has ended, when the phone's storage is inspected, then the name and number stored for it are gone.
11. Given an invalid field or no connection, when I submit, then no place-order request is sent, no attempt starts, and I can still change my cart, name and number.

## US-07 Follow my order

Demo path: yes (criteria 1 and 6).

As a customer, I want live status on screen, so that I know when to collect.

Links: FR-ORDER-01, FR-ORDER-04, FR-ORDER-05, FR-ORDER-06, FR-ORDER-09, NFR-SYNC-02, NFR-SYNC-05, NFR-SYNC-06, NFR-SYNC-07, NFR-REL-01, NFR-A11Y-02, NFR-SEC-01, NFR-SEC-02, NFR-PRIV-03

1. Given my order is open on screen, when crew move it on, then the new status shows within 2 seconds without a refresh.
2. Given crew cancel it, when the change arrives, then I see Cancelled and the reason.
3. Given I was offline while the status changed, when I reconnect, then the current status shows within 5 seconds.
4. Given my phone is offline, when 5 seconds pass, then the app shows it is not connected.
5. Given my order is placed, when I look for a way to cancel, then there is none, and no notification permission is asked for.
6. Given another order's ID without its token, when it is requested, then nothing about it is returned.

## US-08 Come back to my order

As a customer, I want my order still there after a reload, so that I can check it later.

Links: FR-ORDER-11, FR-ORDER-12, FR-ORDER-13, FR-ORDER-14, NFR-DATA-03

1. Given an unfinished order, when I reload or reopen the same browser, then its current status shows.
2. Given my order was cancelled less than 24 hours ago, when I reload, then it shows Cancelled with its reason; after 24 hours it is no longer shown.
3. Given I cleared the browser's data, when I open the app, then no order is shown and the crew's queue still has my order.
4. Given the order becomes Picked up, when the phone receives it, then the stored token is deleted.
5. Given a token stored 90 days ago, when I open the app, then it is deleted.

## US-09 See incoming orders

Demo path: yes (criteria 1 and 2).

As a crew member, I want orders to appear on the tablet, so that I can start making them.

Links: FR-QUEUE-01, FR-QUEUE-02, FR-QUEUE-03, FR-QUEUE-04, FR-QUEUE-05, FR-QUEUE-07, FR-QUEUE-08, FR-APP-02, FR-APP-03, FR-APP-04, FR-APP-05, NFR-SYNC-01, NFR-SYNC-05, NFR-PERF-02, NFR-PLAT-02

1. Given I am signed in, when a customer places an order, then it shows within 2 seconds with number, time, name, full mobile number, lines, options and status.
2. Given three unfinished orders, when I view the queue, then the oldest is first.
3. Given a new order, when it arrives, then it is marked new and a sound plays if the browser allows it; when its status changes, the mark goes.
4. Given orders picked up or cancelled today (New York date), when I open that view, then they are listed.
5. Given the tablet was offline while orders arrived, when it reconnects, then all of them show within 5 seconds.
6. Given the tablet is set to dark, when I open the app, then it uses Espresso with the Espresso PNG wordmark; given light or no setting, then Oat with the Oat PNG wordmark.

## US-10 Move orders through their stages

Demo path: yes (criteria 1, 2 and 6).

As a crew member, I want to update each order's status, so that the customer and my team know where it is.

Links: FR-QUEUE-06, FR-QUEUE-09, FR-QUEUE-11, FR-ORDER-03, FR-ORDER-10, FR-QUEUE-12, NFR-SYNC-04, NFR-REL-03

1. Given a Received order, when I advance it, then it becomes In progress, then Ready, then Picked up, with no step skipped or reversed.
2. Given I mark it Picked up, when any tablet receives or reloads it, then only the last 4 digits of the number are present, in the data as well as on screen.
3. Given another tablet already advanced the order, when I act on the old status, then my change is rejected and the current status shows within 2 seconds.
4. Given a status change, when the record is inspected, then it holds the staff member and time.
5. Given confirmed changes, when the API restarts, then they are all still there.
6. Given a Ready order, when I choose Picked up, then I am asked to confirm; if I do not confirm, it stays Ready.

## US-11 Cancel an order

As a crew member, I want to cancel an order with a reason, so that the customer knows it will not be made.

Links: FR-ORDER-07, FR-ORDER-08, FR-ORDER-09, FR-QUEUE-10, FR-QUEUE-13, FR-PAY-09

1. Given a Received, In progress or Ready order, when I choose a reason and confirm, then it is Cancelled and leaves the queue.
2. Given no reason chosen, when I confirm, then it is not cancelled.
3. Given a Picked up order, when I view it, then it cannot be cancelled.
4. Given a cancelled order, when its records are inspected, then the mock payment is voided and the tablet data holds only the last 4 digits of the number.
5. Given I chose a reason, when I do not confirm the cancellation, then the order is unchanged.

## US-12 Mark things unavailable

Demo path: yes (criteria 2 and 3).

As a crew member, I want to switch off items and options we have run out of, so that customers cannot order them.

Links: FR-AVAIL-01, FR-AVAIL-02, FR-AVAIL-03, FR-AVAIL-04, FR-AVAIL-06, FR-AVAIL-07, FR-CART-07, FR-CHK-09, NFR-SYNC-03

1. Given guacamole is on two items, when I mark it unavailable, then within 2 seconds open phones offer it on neither.
2. Given a whole item is marked unavailable, when a customer views the menu, then it cannot be ordered.
3. Given I turn it back on, when phones receive the change, then it can be ordered again.
4. Given something was unavailable at closing, when the next day starts, then it is still unavailable.
5. Given an accepted order contains it, when I mark it unavailable, then the order is unchanged.

## US-13 Sign in as staff

Demo path: yes (criteria 1 and 5); the crew queue needs sign-in.

As a crew member, I want to sign in with my PIN, so that only staff can manage orders.

Links: FR-AUTH-01, FR-AUTH-02, FR-AUTH-03, FR-AUTH-04, FR-AUTH-11, FR-AUTH-12, NFR-SEC-03, NFR-SEC-04, NFR-SEC-06, NFR-SEC-08

1. Given my account and correct 4-digit PIN, when I sign in, then I see my store's queue only.
2. Given 4 wrong PINs then the right one, when I later enter 4 wrong PINs, then the account is not locked.
3. Given 5 wrong PINs in a row, when I enter the right one, then sign-in is refused.
4. Given I sign out or 12 hours have passed, when the tablet is used, then it shows no orders until someone signs in.
5. Given no staff session, when a staff request is sent to the server, then it is refused.

## US-14 Set up and unlock accounts

Demo path: in part (criteria 1 and 2, first-run setup).

As a manager, I want to set my PIN on first run and unlock staff, so that a lockout does not stop the store.

Links: FR-AUTH-05, FR-AUTH-06, FR-AUTH-07, FR-AUTH-08, FR-AUTH-09, FR-AUTH-10, NFR-SEC-05

1. Given a fresh install, when I enter the setup code and a 4-digit PIN, then the manager account works; using the code again is refused.
2. Given a fresh install, when PIN setup is tried without the code, then it is refused.
3. Given a crew account with no PIN, when I set one, then that person can sign in.
4. Given a locked crew account, when I set a new PIN, then it unlocks and the old PIN fails.
5. Given a crew session, when it tries to set or unlock a PIN, then it is refused.
6. Given my manager account is locked, when the installer runs the documented command, then first-run setup is available again with a new code.

## US-15 Keep store hours right

As the owner, I want to set hours and holidays, so that orders arrive only when the store is open.

Links: FR-STORE-01, FR-STORE-02, FR-STORE-06, FR-STORE-07

1. Given weekly hours are changed with the documented command, when ordering is next checked, then the new hours apply without a code change.
2. Given a holiday entry marks a date closed, when a customer orders that day, then it is refused.
3. Given a holiday entry gives special hours, when a customer orders, then those hours replace the weekly ones for that date only.
4. Given hours with a closing time at or before the opening time (for example 18:00 to 01:00), when I run the command, then they are refused.

## US-16 Keep customer data only as long as needed

Demo path: in part (criterion 4, store ID on every record).

As the owner, I want old order data removed, so that we do not hold personal data we do not need.

Links: NFR-DATA-01, NFR-DATA-02, NFR-DATA-04, NFR-DATA-05, NFR-DATA-06, NFR-DATA-07, NFR-DATA-08, NFR-DATA-09, NFR-DATA-10, NFR-SEC-09, NFR-SEC-10

1. Given the default purge age and an order 83 days old, when the purge runs, then no name or number for it remains in any table or event.
2. Given an order 82 days old, when the purge runs, then it is unchanged.
3. Given a hosted deployment is prepared, when the checklist is run, then backup retention is 7 days or less, a restore purges before serving, and no other copy of order data is kept past 90 days.
4. Given the database, when its tables are inspected, then every business record has a store ID.
5. Given a purge age of 84 days is configured, when the API starts, then it refuses to start.
6. Given a hosted deployment with the API stopped, when an order passes 90 days, then no copy of its data remains (proposed, confirm at Gate 1).
7. Given the seed data, test data and demo instructions, when reviewed, then developer and CI databases are given only made-up names and numbers (proposed, confirm at Gate 1).

## US-17 Prove the pilot works and can grow

Demo path: in part (criteria 1, 3, 5, 6 and 7).

As the owner, I want the pilot to run and be tested without outside services, so that I can demo it and add later phases without a rewrite.

Links: FR-PAY-07, NFR-OPS-01, NFR-OPS-02, NFR-OPS-03, NFR-OPS-04, NFR-EXT-01, NFR-EXT-02, NFR-EXT-03, NFR-EXT-04

1. Given a clean checkout, when the documented commands are run, then both apps work on one machine.
2. Given a pull request, when CI runs, then build, unit and end-to-end sync tests run.
3. Given a second test payment provider behind `PaymentProvider`, when it is configured, then orders work without changes to order logic.
4. Given the dependencies and network traffic, when reviewed, then no real payment, POS or delivery service is used.
5. Given a placed order, when its record is inspected, then it names the phone app as its source and holds its amounts in integer cents.
6. Given a menu item's name and price are changed and the seed data is loaded again, when IDs are compared, then the item and option IDs are the same.
7. Given a test that calls the server's order-creation operation without the phone app, when it runs, then an order is created and reaches the crew queue.
