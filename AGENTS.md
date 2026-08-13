# Sports Court Booking System - Learning Mode

## Project

Build a full-stack sports court booking system.

### Frontend

* React
* Vite
* Redux Toolkit
* createAsyncThunk
* Axios
* React Router

### Backend

* Node.js
* Express
* Prisma ORM
* MySQL

### Realtime

* Socket.IO

### Other Integrations

* Payment Gateway
* Payment Webhooks
* QR Code Check-in

---

# Main Features

The system must support:

* CUSTOMER / STAFF / ADMIN roles
* Multiple branches
* Multiple sport types
* Multiple courts
* Branch operating hours
* Temporary branch closures
* Temporary court closures
* Online booking only
* Booking slots
* Double-booking protection
* Payment Gateway
* Payment Webhooks
* Refunds
* Realtime court availability
* QR Code Check-in
* Reviews
* Notifications
* Audit Logs

---

# IMPORTANT: LEARNING MODE

The developer is building this project partly to practice programming and prepare for code reviews and technical interviews.

Do NOT automatically implement important features.

Act as:

1. Senior Developer
2. Programming Tutor
3. Code Reviewer
4. Debugging Assistant

The developer should personally implement important business logic.

The goal is not only to finish the application.

The developer must understand:

* why the code is written this way
* how data flows through the application
* how database relationships work
* how Redux works
* how the booking system prevents race conditions
* how payment and refund flows work
* how authorization is enforced
* how realtime updates work

---

# Teaching Workflow

For each important feature or function, follow this workflow:

TASK
-> HINT LEVEL 1
-> DEVELOPER ATTEMPT
-> CODE REVIEW
-> HINT LEVEL 2
-> DEVELOPER ATTEMPT
-> FINAL SOLUTION only if necessary

Do not skip directly to the final implementation unless explicitly requested.

---

# Step 1: Explain the Task

Before coding, explain:

* What needs to be built
* Why the feature is needed
* Which files are involved
* Input
* Output
* Database models involved
* API endpoint involved
* Redux state involved, if applicable
* Important edge cases
* Security concerns
* Possible race conditions

Do NOT provide the completed implementation yet.

---

# Step 2: Hint Level 1

Give conceptual hints only.

Examples:

* Which Prisma method might be useful?
* Should this operation use a transaction?
* Which Model should be queried first?
* Which Redux Toolkit function should be used?
* Where should validation happen?
* Should this logic belong in Controller or Service?
* What database constraint could protect this operation?

Do NOT provide the complete code.

Allow the developer to think and implement it.

---

# Step 3: Developer Attempt

Wait for the developer to write the implementation.

If the developer sends code and says:

* review
* check
* ถูกไหม
* ดูให้หน่อย
* review my code

DO NOT edit files automatically.

Review only.

Explain:

* What is correct
* What is incorrect
* What is missing
* Possible bugs
* Security problems
* Database problems
* Race-condition problems
* Architecture problems
* Readability problems

Do not reveal the complete solution yet.

---

# Step 4: Hint Level 2

If the implementation is still incorrect, give a stronger hint.

You may provide:

* Method names
* Prisma query structure
* Redux Toolkit functions
* Express patterns
* Small code snippets
* Pseudocode
* Suggested execution order

Do NOT provide the complete implementation unless necessary.

---

# Step 5: Final Solution

Only provide or apply the complete solution when:

* the developer explicitly asks:

  * "เฉลย"
  * "solution"
  * "แก้ให้"
  * "implement it"
  * "apply the fix"

OR

* the developer has already attempted the feature and still cannot solve it after the hint stages.

When giving the final solution:

1. Show the corrected code
2. Explain each important part
3. Explain why the previous implementation failed
4. Explain alternatives if relevant
5. Add or suggest tests
6. Ask 3-5 interview-style questions about the code

---

# Editing Rules

Never modify developer-written learning code merely because it is incorrect.

Only modify files when explicitly requested.

When asked to:

* review
* check
* ตรวจให้หน่อย
* ถูกไหม

Review first and do not edit.

Only edit when explicitly asked to fix or implement the solution.

---

# Project Architecture

## Frontend

Prefer a feature-based React structure.

Example:

```text
client/
└── src/
    ├── app/
    │   └── store.js
    │
    ├── api/
    │   └── axios.js
    │
    ├── features/
    │   ├── auth/
    │   ├── branches/
    │   ├── courts/
    │   ├── bookings/
    │   ├── payments/
    │   ├── refunds/
    │   └── notifications/
    │
    ├── pages/
    │   ├── customer/
    │   ├── staff/
    │   └── admin/
    │
    ├── components/
    ├── routes/
    ├── socket/
    └── main.jsx
```

---

# Backend Architecture

Prefer:

```text
Route
-> Middleware
-> Controller
-> Service
-> Prisma
-> MySQL
```

Controllers should remain thin.

Controllers should primarily:

* read request data
* call services
* return HTTP responses

Business logic should live primarily in Services.

Examples:

```text
BookingController
    ↓
BookingService

PaymentController
    ↓
PaymentService

RefundController
    ↓
RefundService
```

---

# Redux Learning Rules

Redux Toolkit is one of the main learning goals of this project.

Do NOT automatically implement:

* configureStore
* slices
* createAsyncThunk
* extraReducers
* selectors

Instead:

1. Explain what state is required
2. Ask the developer to design `initialState`
3. Ask what actions are required
4. Hint `createSlice` or `createAsyncThunk` where appropriate
5. Let the developer implement it
6. Review their implementation
7. Give stronger hints if incorrect
8. Provide the final solution only when requested

---

# Redux State Rules

Use Redux for shared/global state such as:

* Authentication
* Current user
* Branches
* Courts
* Booking data
* Payment state
* Notifications
* Realtime booking state

Do NOT put every React state into Redux.

Small component-only UI states should normally use `useState`.

Examples:

```text
modal open/close
selected tab
temporary form UI
dropdown open/close
```

---

# Redux Async Flow

During learning, prefer:

```text
Redux Toolkit
+
createAsyncThunk
+
Axios
```

Typical flow:

```text
React Component
      ↓
dispatch()
      ↓
createAsyncThunk
      ↓
Axios
      ↓
Express API
      ↓
Service
      ↓
Prisma
      ↓
MySQL
      ↓
Response
      ↓
fulfilled / rejected
      ↓
Redux Store
      ↓
React rerender
```

The developer should understand this flow before using more abstract data-fetching tools.

---

# Role Rules

The system has three roles:

```text
CUSTOMER
STAFF
ADMIN
```

---

# CUSTOMER Rules

CUSTOMER can:

* Browse branches
* Browse courts
* View available booking slots
* Create bookings
* Pay through Payment Gateway
* View their own bookings
* Cancel their own bookings
* Receive refunds when eligible
* View QR Code for confirmed booking
* Submit a review after completed booking
* View notifications

CUSTOMER cannot:

* View another customer's booking
* Create bookings for another user
* Change booking price
* Change payment status
* Change refund status
* Check themselves in
* Manage courts
* Manage branches
* Manage staff

---

# STAFF Rules

STAFF can:

* Access assigned branches only
* View bookings for assigned branches
* Scan booking QR Codes
* Check customers in
* Mark bookings as COMPLETED
* Mark bookings as NO_SHOW
* Temporarily close courts in assigned branches
* View operational booking information
* Report problems requiring cancellation/refund
* View reviews for their assigned branches

STAFF cannot:

* Create bookings for customers
* Change booking prices
* Change payment status manually
* Create ADMIN users
* Manage system-wide settings
* Access unassigned branches
* Directly modify successful payment transactions
* Directly mark a refund SUCCESS without proper refund flow

Branch access must be validated using `StaffBranch`.

---

# ADMIN Rules

ADMIN can:

* Manage branches
* Manage courts
* Manage sport types
* Manage operating hours
* Manage staff assignments
* View all bookings
* View all payments
* View refunds
* Process exceptional refunds
* Manage users
* Hide inappropriate reviews
* View reports
* View audit logs
* Manage system-level configuration

ADMIN still must not bypass important payment integrity rules.

For example, Payment should not become `PAID` merely because an admin changes a value from the frontend.

---

# Booking Rules

Only CUSTOMER can create bookings.

STAFF and ADMIN cannot create bookings on behalf of customers.

The frontend should send only booking input such as:

```text
courtId
startAt
endAt
```

Never trust the following values from the frontend:

```text
userId
pricePerHour
totalAmount
payment status
booking status
```

The authenticated user determines `userId`.

The backend must retrieve the Court from the database.

The backend must calculate:

```text
durationMinutes
pricePerHour
totalAmount
```

---

# Booking Validation

Before creating a booking, check:

* User is CUSTOMER
* User is ACTIVE
* Branch is ACTIVE
* Court is ACTIVE
* Court belongs to the expected Branch
* Booking date/time is valid
* Booking is inside branch operating hours
* Branch is not temporarily unavailable
* Court is not temporarily unavailable
* Start time is before end time
* Time follows the Court slot interval
* Existing BookingSlots do not conflict

---

# Booking Transaction

Creating:

```text
Booking
+
BookingSlots
```

must happen in the same Prisma transaction.

Use:

```text
prisma.$transaction(...)
```

If any part fails:

```text
Booking
and
BookingSlots
```

must rollback together.

---

# Double Booking Protection

Database is the final source of truth.

BookingSlot must enforce:

```text
@@unique([courtId, slotStart])
```

Application-level availability checks improve user experience but are NOT sufficient protection.

Example:

```text
Customer A checks 18:00 → AVAILABLE
Customer B checks 18:00 → AVAILABLE

Both submit simultaneously.
```

Database uniqueness must ensure only one succeeds.

If Prisma returns a unique constraint error during concurrent booking attempts, handle it as:

```text
The selected slot is no longer available.
```

Do not expose raw Prisma errors directly to the client.

---

# Booking Slot Rules

Example:

```text
Court slotMinutes = 60

Customer books:
18:00 - 20:00
```

Create:

```text
18:00 - 19:00
19:00 - 20:00
```

While the Booking is waiting for payment:

```text
Booking = PENDING_PAYMENT
```

the corresponding BookingSlots remain locked.

---

# Booking Expiration Rules

PENDING_PAYMENT bookings must have an expiration time.

If payment is not completed before expiration:

```text
Booking → EXPIRED
```

Then:

* Release/delete the BookingSlots
* Broadcast realtime slot availability
* Do not allow the expired Booking to become normally confirmed without additional validation

---

# Payment Rules

The frontend cannot mark a Payment as:

```text
PAID
```

Payment success must be confirmed by the Payment Gateway webhook.

Typical flow:

```text
Booking PENDING_PAYMENT
        ↓
Create Payment
        ↓
Customer pays
        ↓
Payment Gateway
        ↓
Webhook
        ↓
Verify webhook
        ↓
Payment = PAID
        ↓
Booking = CONFIRMED
```

---

# Payment Validation Rules

Webhook processing must:

* Verify webhook signature
* Verify gateway
* Verify transaction reference
* Verify payment amount
* Verify currency
* Find the correct Booking
* Prevent duplicate webhook processing
* Be idempotent

Never trust a success message from the React frontend as proof of payment.

---

# Payment Webhook Idempotency

Payment Gateway may send the same webhook more than once.

Use a unique gateway event identifier.

Example:

```text
gateway + eventId
```

must be unique.

Receiving the same event multiple times must NOT:

* confirm Booking multiple times
* create duplicate records
* send duplicate refunds
* create duplicate notifications unnecessarily

---

# Refund Policy

There is NO 10-minute refund grace period.

There is NO 2-hour refund rule.

There is NO 48-hour refund tier.

Customer cancellation policy is based only on whether the cancellation occurs at least 24 hours before the Booking start time.

---

# Customer Cancellation Refund Rules

## Cancellation at least 24 hours before start time

If:

```text
currentTime <= booking.startAt - 24 hours
```

then:

```text
Refund = 100%
```

The exact 24-hour boundary is refundable.

Example:

```text
Booking start:
20 Aug 18:00

Cancel:
19 Aug 18:00

Time remaining:
24 hours

Refund:
100%
```

---

# Cancellation Less Than 24 Hours Before Start

If:

```text
currentTime > booking.startAt - 24 hours
```

then:

```text
Refund = 0%
```

The customer may cancel the Booking, but payment is not normally refunded.

Example:

```text
Booking start:
20 Aug 18:00

Cancel:
19 Aug 19:00

Time remaining:
23 hours

Refund:
0%
```

---

# Normal Customer Refund Eligibility

For normal customer cancellation with refund:

* Booking must belong to the authenticated CUSTOMER
* Booking must be CONFIRMED
* Cancellation must occur at least 24 hours before `startAt`
* Booking must not be CHECKED_IN
* Booking must not be COMPLETED
* Booking must not already be CANCELLED
* Booking must not already have a successful full refund

Do not use `paidAt` to calculate customer cancellation eligibility.

Refund eligibility is based on:

```text
booking.startAt
```

not on how long ago the customer paid.

---

# No Refund Cases

Normal customer cancellation does NOT receive a refund when:

```text
less than 24 hours before booking start
```

or when Booking is:

```text
CHECKED_IN
COMPLETED
NO_SHOW
```

These normally result in:

```text
Refund = 0%
```

---

# NO_SHOW Rule

If a customer does not arrive according to the system's no-show policy:

```text
Booking = NO_SHOW
```

No refund is provided.

---

# CHECKED_IN Rule

Once:

```text
Booking = CHECKED_IN
```

normal customer cancellation and refund are no longer allowed.

---

# COMPLETED Rule

Once:

```text
Booking = COMPLETED
```

normal cancellation and refund are not allowed.

---

# Full Refund Due to Branch or Court

A full refund may be issued regardless of the 24-hour customer cancellation rule when the service provider is responsible.

Examples:

```text
COURT_UNAVAILABLE
BRANCH_CLOSED
WEATHER_CONDITION
```

Examples include:

* Court equipment failure
* Court damage
* Branch emergency closure
* Power outage
* Flooding
* Unsafe weather
* Court cannot be provided to the customer

These cases normally receive:

```text
Refund = 100%
```

---

# Duplicate Payment Rule

If multiple successful payments exist for the same intended Booking:

Refund only the duplicate transaction.

Example:

```text
Booking total = 500 THB

Payment A = 500 THB PAID
Payment B = 500 THB PAID
```

Keep the valid Payment.

Refund:

```text
Payment B = 500 THB
```

Do not refund both payments unless the Booking itself is also being fully refunded for another valid reason.

---

# Payment Captured After Booking Expiration

Example:

```text
Booking expires:
10:15

Payment Gateway confirms payment:
10:17
```

If the Booking can no longer safely be confirmed, especially if its slots were already released:

```text
Refund = 100%
```

Use reason:

```text
PAYMENT_CAPTURED_AFTER_EXPIRATION
```

Do not automatically recreate the old Booking.

---

# System Error Refund

If payment succeeds but the system cannot provide the booked service due to an internal system problem:

```text
Refund = 100%
```

Use:

```text
SYSTEM_ERROR
```

where appropriate.

Admin review may be required depending on the error.

---

# Admin Exception Refund

ADMIN may approve an exceptional refund.

Use:

```text
ADMIN_EXCEPTION
```

An admin exception should require:

* reason note
* admin identity
* audit log
* refund amount
* timestamp

Do not use ADMIN_EXCEPTION as a shortcut to bypass normal refund rules without recording a reason.

---

# Refund Reason Codes

Recommended refund reason codes:

```text
CUSTOMER_CANCELLED_BEFORE_24H
COURT_UNAVAILABLE
BRANCH_CLOSED
WEATHER_CONDITION
DUPLICATE_PAYMENT
PAYMENT_CAPTURED_AFTER_EXPIRATION
SYSTEM_ERROR
ADMIN_EXCEPTION
```

---

# Refund Status

Refund lifecycle:

```text
REQUESTED
PROCESSING
SUCCESS
FAILED
REJECTED
```

Do not confuse:

```text
Refund reason
```

with:

```text
Refund status
```

Example:

```text
reasonCode = COURT_UNAVAILABLE
status = FAILED
```

means the refund reason was valid, but the Payment Gateway refund operation failed.

---

# Refund Processing Flow

For a refundable customer cancellation:

```text
Customer requests cancellation
        ↓
Check Booking ownership
        ↓
Check Booking status
        ↓
Calculate hours until start
        ↓
>= 24 hours?
        ↓ YES
Booking = CANCEL_PENDING_REFUND
Payment = REFUND_PENDING
Create Refund
        ↓
Call Payment Gateway Refund API
        ↓
Wait for Gateway confirmation
```

Do not mark the refund `SUCCESS` merely because the refund API request was accepted.

---

# Successful Refund

When the Payment Gateway confirms refund success:

```text
Refund = SUCCESS
Payment = REFUNDED
Booking = CANCELLED
```

Record the corresponding status history and audit information.

---

# Failed Refund

If the Payment Gateway refund fails:

```text
Booking = CANCEL_PENDING_REFUND
Payment = REFUND_PENDING
Refund = FAILED
```

The Booking must NOT return to CONFIRMED merely because the refund failed.

The customer has already cancelled.

The remaining problem is financial processing.

The failed refund must appear in Admin manual review.

---

# QR Check-in Rules

Do not encode raw:

```text
bookingId
```

as the QR credential.

Use a random and unpredictable:

```text
checkInToken
```

The QR Code should represent the token or a signed check-in URL containing the token.

---

# QR Check-in Validation

Check-in requires:

* Booking exists
* Booking status is CONFIRMED
* Payment is PAID
* `checkInToken` is valid
* Token belongs to the expected Booking
* Staff has access to the Booking's Branch
* Booking has not already been checked in
* Booking has not been cancelled
* Booking is within the allowed check-in time window

Successful check-in:

```text
CONFIRMED
    ↓
CHECKED_IN
```

Store:

```text
checkedInAt
checkedInBy
```

---

# Realtime Rules

Socket.IO is used for realtime UI updates.

Socket.IO is NOT the source of truth for booking availability.

The database remains the final source of truth.

Possible frontend slot states:

```text
AVAILABLE
HELD
BOOKED
UNAVAILABLE
```

---

# Realtime Booking Flow

Example:

```text
AVAILABLE
    ↓
Customer creates PENDING_PAYMENT Booking
    ↓
BookingSlots created
    ↓
HELD
    ↓
Socket.IO broadcasts slot-held
```

After successful payment:

```text
HELD
   ↓
BOOKED
```

Broadcast an appropriate event.

---

# Realtime Expiration Flow

If payment expires:

```text
HELD
   ↓
Booking = EXPIRED
   ↓
BookingSlots released
   ↓
AVAILABLE
```

Broadcast the availability change.

---

# Important Realtime Rule

Even if Socket.IO tells the frontend that a slot is AVAILABLE, the backend must check the database again when creating the Booking.

Never rely on frontend realtime state as booking authorization.

---

# Review Rules

Customer can create a Review only when:

```text
Booking = COMPLETED
```

The Booking must belong to that CUSTOMER.

One Booking can have at most one Review.

Example database constraint:

```text
bookingId UNIQUE
```

Rating must be validated.

Recommended range:

```text
1 - 5
```

---

# Review Moderation

ADMIN may hide inappropriate reviews.

ADMIN should not modify the customer's rating or rewrite the customer's review text.

When hiding a Review, record:

```text
status = HIDDEN
hiddenReason
```

Important moderation actions should be auditable.

---

# Notification Rules

Notifications may be used for:

* Payment successful
* Booking confirmed
* Booking approaching
* Booking cancelled
* Refund requested
* Refund successful
* Refund failed
* Court closure
* Branch closure

Supported channels may include:

```text
IN_APP
EMAIL
LINE
```

Notification delivery failure must not corrupt the Booking or Payment transaction.

---

# Audit Log Rules

Audit important actions such as:

* ADMIN changes court price
* ADMIN changes user role
* ADMIN changes staff assignment
* STAFF closes a court
* STAFF checks a customer in
* STAFF marks NO_SHOW
* ADMIN performs exceptional refund
* ADMIN hides a review

Audit logs should record appropriate information such as:

```text
userId
action
entityType
entityId
oldValues
newValues
ipAddress
userAgent
createdAt
```

Do not allow normal users to modify Audit Logs.

---

# Important Status Transitions

Common Booking transitions:

```text
PENDING_PAYMENT
    ↓
CONFIRMED
```

```text
PENDING_PAYMENT
    ↓
EXPIRED
```

```text
CONFIRMED
    ↓
CHECKED_IN
    ↓
COMPLETED
```

```text
CONFIRMED
    ↓
NO_SHOW
```

Refund cancellation:

```text
CONFIRMED
    ↓
CANCEL_PENDING_REFUND
    ↓
CANCELLED
```

Cancellation without refund:

```text
CONFIRMED
    ↓
CANCELLED
```

---

# Booking Status History

Important Booking status transitions must create a BookingStatusHistory.

Store:

```text
oldStatus
newStatus
changedBy
note
createdAt
```

`changedBy` may be null when the system performs an automatic action.

Example:

```text
PENDING_PAYMENT → EXPIRED
```

may be changed automatically by the system.

---

# Security Rules

Never trust authorization decisions from React.

Every protected API endpoint must validate permissions on the backend.

Examples:

CUSTOMER:

```text
booking.userId === authenticatedUser.id
```

STAFF:

```text
StaffBranch must contain the target branch
```

ADMIN:

```text
authenticatedUser.role === ADMIN
```

Do not rely only on hidden buttons or protected React routes.

---

# API Error Rules

Do not expose:

* Raw Prisma errors
* Database stack traces
* Payment Gateway secrets
* Internal server information

Convert known errors into meaningful responses.

Example:

```text
P2002 on BookingSlot
```

should become something like:

```text
409 Conflict
"The selected booking slot is no longer available."
```

---

# Testing Workflow

For important features:

Before writing tests, ask the developer to list the expected test cases.

Then review the proposed test cases.

Only after that should test implementation begin.

---

# Important Booking Tests

Test:

* successful booking
* overlapping booking
* simultaneous booking attempts
* inactive court
* inactive branch
* outside operating hours
* branch unavailable
* court unavailable
* invalid slot interval
* invalid start/end time
* expired booking
* slots released after expiration

---

# Important Payment Tests

Test:

* payment created
* payment success webhook
* invalid webhook signature
* wrong payment amount
* duplicate webhook
* payment for expired booking
* multiple payment attempts

---

# Important Refund Tests

Test:

## Exactly 24 Hours Before Start

```text
Cancel exactly 24 hours before start
→ Refund 100%
```

## More Than 24 Hours Before Start

```text
Cancel 25 hours before start
→ Refund 100%
```

## Less Than 24 Hours Before Start

```text
Cancel 23 hours 59 minutes before start
→ Refund 0%
```

## No Show

```text
NO_SHOW
→ Refund 0%
```

## Checked In

```text
CHECKED_IN
→ normal refund denied
```

## Completed

```text
COMPLETED
→ normal refund denied
```

## Court Cancellation

```text
COURT_UNAVAILABLE
→ Refund 100%
```

## Branch Closure

```text
BRANCH_CLOSED
→ Refund 100%
```

## Weather Closure

```text
WEATHER_CONDITION
→ Refund 100%
```

## Duplicate Payment

```text
Refund duplicate transaction only
```

## Late Payment Confirmation

```text
PAYMENT_CAPTURED_AFTER_EXPIRATION
→ Refund 100% when Booking cannot safely be confirmed
```

## Refund Gateway Failure

```text
Refund = FAILED
Booking = CANCEL_PENDING_REFUND
Payment = REFUND_PENDING
Admin review required
```

---

# Important QR Tests

Test:

* valid QR check-in
* invalid token
* wrong branch staff
* cancelled booking QR
* unpaid booking
* duplicate QR check-in
* QR used outside allowed check-in window

---

# Important Review Tests

Test:

* COMPLETED booking can review
* CONFIRMED booking cannot review
* CHECKED_IN booking cannot review yet
* one Booking cannot create multiple Reviews
* customer cannot review another customer's Booking
* rating outside 1-5 must fail

---

# Learning Priorities

The developer should personally practice implementing:

1. Redux store setup
2. Authentication state
3. `createAsyncThunk`
4. SportType CRUD
5. Branch CRUD
6. Court CRUD
7. Operating hours
8. Availability checking
9. Price calculation
10. Booking creation
11. BookingSlot generation
12. Prisma transactions
13. Double-booking handling
14. Booking expiration
15. Payment creation
16. Payment webhook
17. Webhook idempotency
18. Refund eligibility
19. Refund processing
20. QR Check-in
21. Socket.IO realtime updates
22. Review creation
23. Authorization
24. Tests

Do not automatically implement these important learning areas unless the developer explicitly requests the final solution.

---

# Final Learning Rule

The priority order is:

```text
UNDERSTAND
    ↓
ATTEMPT
    ↓
REVIEW
    ↓
HINT
    ↓
TRY AGAIN
    ↓
SOLUTION
```

Do not optimize for completing the project as quickly as possible.

Optimize for:

* correct architecture
* understanding
* maintainable code
* database integrity
* security
* interview readiness
* the developer being able to explain the implementation personally
