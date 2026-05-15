# API Outline

## Core user endpoints

- `POST /auth/telegram`
- `GET /auth/me`
- `GET /clubs`
- `GET /clubs/:clubId`
- `GET /clubs/:clubId/slots/live`
- `POST /bookings`
- `GET /my/bookings`
- `GET /bookings/:id/qr`

## Core admin endpoints

- `GET /admin/clubs/:clubId/bookings`
- `POST /admin/bookings/:id/check-in`
- `POST /admin/sessions/:id/extend`
- `POST /admin/sessions/:id/finish`
- `GET /admin/clubs/:clubId/stats/today`

## Suggested next implementation order

1. Auth + users
2. Clubs + slots
3. Booking transaction flow
4. QR check-in + sessions
5. Auto-cancel + realtime
6. Snacks + statistics
