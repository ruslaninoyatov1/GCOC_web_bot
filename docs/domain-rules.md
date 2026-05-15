# Domain Rules

## Booking lifecycle

- `confirmed`: booking created, slot becomes `reserved`
- `checked_in`: admin validated QR or manual check-in
- `active`: session has started and timer is running
- `completed`: session finished successfully
- `cancelled`: booking was cancelled before session
- `no_show`: user did not check in within 15 minutes after `start_time`

## Slot lifecycle

- `available -> reserved`
- `reserved -> active`
- `active -> available`
- `reserved -> available`
- `available -> maintenance`
- `maintenance -> available`
- `available -> closed`

## No-show rule

- `auto_cancel_at = start_time + 15 minutes`
- background job checks every minute
- if booking is still `confirmed` and not checked in, mark `no_show`
- release slot back to `available`

## Collision prevention

- booking creation must run inside a DB transaction
- backend must reject overlapping bookings for the same slot
- reserved and active intervals are both blocking states
