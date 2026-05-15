# GameClub OS Master Taskboard

Bu fayl loyiha uchun asosiy ish rejasidir. Keyingi barcha development shu checklist bo'yicha olib boriladi.

## Status legend

- `[ ]` pending
- `[~]` in progress
- `[x]` done
- `[!]` blocked/risk

## North Star

Maqsad: GameClub OS'ni MVP'dan production-ready holatga olib chiqish.

Definition of done:

- Telegram Web App orqali user booking qila oladi
- Admin QR orqali check-in qila oladi
- Session timer va auto-cancel ishlaydi
- Realtime slot status ishlaydi
- Snacks, stats, ratings ishlaydi
- Deployment, monitoring, security, docs tayyor bo'ladi

## Epic 0. Project Foundation

- [x] Monorepo bootstrap
- [x] Backend skeleton
- [x] Frontend skeleton
- [x] Prisma draft schema
- [~] Master taskboard yaratish
- [ ] Local dev environment standardize qilish
- [ ] Seed data strategy yaratish
- [ ] Env management va `.env.example`larni to'ldirish
- [ ] Git repo init va branch strategy

## Epic 1. Backend Core

- [x] Prisma service integration
- [x] Auth module skeleton
- [x] Roles guard
- [x] Clubs CRUD foundation
- [x] Slots CRUD foundation
- [x] Bookings foundation
- [x] Sessions module implement qilish
- [x] Snacks module implement qilish
- [x] Statistics module implement qilish
- [x] Ratings module implement qilish
- [x] Notifications module implement qilish
- [ ] QR check-in module'ni alohida servicega ajratish
- [ ] Global exception format
- [ ] API response conventions
- [ ] Request logging
- [ ] Config validation

## Epic 2. Database and Prisma

- [ ] Prisma schema audit va normalization
- [ ] Initial migration yaratish
- [ ] Seed script yozish
- [ ] Demo club + demo slots + demo snacks seed
- [ ] Indexes audit
- [ ] Booking overlap constraint strategy
- [ ] Soft delete strategy kerak joylarga qo'llash
- [ ] Audit timestamps review

## Epic 3. Authentication and Authorization

- [x] Telegram auth skeleton
- [x] Telegram WebApp `initData` verification
- [ ] JWT refresh/session strategy qarori
- [x] Admin ownership checks
- [ ] Super admin privilege matrix
- [x] Club-level access restriction
- [ ] Rate limit
- [ ] Security headers

## Epic 4. Booking Domain

- [x] Booking create flow foundation
- [x] Booking cancel foundation
- [x] My bookings foundation
- [x] Booking QR foundation
- [ ] Booking validation hardening
- [ ] Booking price calculator service
- [ ] Booking summary payload cleanup
- [ ] Booking status transition guardrails
- [x] No-show automation job
- [x] Booking reminder scheduler
- [ ] Manual check-in flow
- [ ] Booking extension rules
- [ ] Booking tests

## Epic 5. Session Domain

- [x] Session entity lifecycle implement qilish
- [x] `start-session` endpoint
- [x] `pause` endpoint
- [x] `resume` endpoint
- [x] `extend` endpoint
- [x] `finish` endpoint
- [x] Remaining time calculator
- [x] Extra time pricing
- [x] Session completion revenue posting
- [x] Session state transition tests

## Epic 6. Realtime and Jobs

- [x] Socket.IO gateway setup
- [x] `slot_status_updated` event
- [x] `booking_created` event
- [x] `booking_cancelled` event
- [x] `booking_checked_in` event
- [x] `session_started` event
- [x] `session_finished` event
- [x] `timer_updated` event
- [x] Redis integration
- [x] BullMQ integration
- [x] Auto-cancel worker
- [x] Reminder worker

## Epic 7. User Web App

- [x] App shell routing
- [x] Telegram SDK integration
- [x] Auth bootstrap flow
- [x] Home page
- [x] Club page
- [x] Slot selection page
- [x] Snack selection page
- [x] Booking summary page
- [x] QR booking page
- [x] My bookings page
- [x] Wallet/Loyalty placeholder page
- [x] Tournaments placeholder page
- [x] Friends placeholder page
- [x] Profile page
- [x] Loading/empty/error states
- [x] Zustand or RTK store structure
- [x] React Query API layer
- [x] Socket client layer

## Epic 8. Admin Panel

- [x] Admin shell layout
- [x] Dashboard page
- [x] Slots page
- [x] Bookings page
- [x] QR scanner page
- [x] Sessions page
- [x] Snacks page
- [x] Pricing page
- [x] Statistics page
- [x] Tournaments admin page
- [x] Ads/VIP placeholder page
- [x] Admin auth guard in frontend

## Epic 9. Snacks

- [x] Snack CRUD API
- [x] Snack stock decrement on booking
- [x] Snack stock restore on cancel
- [x] Snack low-stock alert basis
- [x] User snack selector UI
- [x] Admin snack management UI

## Epic 10. Statistics and Reporting

- [x] Today stats endpoint
- [x] Weekly stats endpoint
- [x] Monthly stats endpoint
- [x] Slot usage stats
- [x] Snack sales stats
- [x] No-show rate stats
- [x] Dashboard aggregation query optimization
- [x] Admin charts UI

## Epic 11. Ratings

- [x] Rating submission rules
- [x] Rating create endpoint
- [x] Club ratings list endpoint
- [x] Rating prompt after completed session
- [x] Admin rating visibility

## Epic 12. Notifications

- [x] Telegram bot notification service
- [x] Booking confirmed notification
- [x] Booking reminder notification
- [x] Booking cancelled notification
- [x] No-show notification
- [x] Session started notification
- [x] Session finished notification
- [x] Admin new booking notification
- [x] Admin no-show notification

## Epic 13. UI/UX Polish

- [x] Design tokens finalize
- [x] Dark gaming theme production polish
- [x] Mobile-first QA
- [x] Telegram-safe spacing and buttons
- [x] Reusable status badges
- [x] Toast/feedback system
- [x] Skeleton loaders
- [x] Accessibility pass

## Epic 14. QA and Testing

- [ ] Backend unit test setup
- [ ] Backend integration test setup
- [ ] Booking overlap tests
- [ ] Auto-cancel tests
- [ ] Session timer tests
- [ ] Frontend component tests
- [ ] Frontend flow smoke tests
- [ ] End-to-end happy path
- [ ] End-to-end no-show path
- [ ] End-to-end admin check-in path

## Epic 15. DevOps and Release

- [ ] Production env matrix
- [ ] Docker setup
- [ ] Postgres production config
- [ ] Redis production config
- [ ] CI pipeline
- [ ] Migration deploy workflow
- [ ] Frontend build deploy workflow
- [ ] Backend deploy workflow
- [ ] Monitoring and logs
- [ ] Backup policy
- [ ] Rollback checklist

## Epic 16. Documentation

- [x] Initial README
- [x] MVP roadmap
- [x] Domain rules
- [x] API outline
- [x] Master taskboard
- [ ] Local setup guide
- [ ] API usage examples
- [ ] Admin usage guide
- [ ] Release checklist

## Execution Order

### Phase A. MVP backend completion

- [~] Auth hardening
- [~] Clubs/slots cleanup
- [~] Booking flow stabilization
- [x] Sessions
- [x] Snacks
- [x] Stats
- [x] Auto-cancel
- [x] Notifications

### Phase B. User app completion

- [x] App shell and auth
- [x] Booking flow UI
- [x] QR page
- [x] My bookings

### Phase C. Admin completion

- [x] Dashboard
- [x] Bookings
- [x] QR scanner
- [x] Sessions
- [x] Slots
- [x] Snacks
- [x] Stats

### Phase D. Production readiness

- [ ] Tests
- [ ] Security
- [ ] Deployment
- [ ] Docs
- [ ] Final QA

## Current Focus

Hozirgi sprint:

1. Booking domain hardening va tests'ni kengaytirish
2. Tournament/ads business modules uchun backend foundation
3. DevOps va production hardening
4. Local setup va release docs

## Working Rule

Har keyingi turn'da:

1. `Current Focus` bo'limidagi navbatdagi item olinadi
2. kod yoziladi
3. checklist update qilinadi
4. keyingi itemga o'tiladi
