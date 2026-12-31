<!-- Approved in Space. Change it there: this copy is written by the factory. -->
# Public Studio Landing Page & Live Weekly Timetable

**In one line:** like today's starter timetable page, but expanded into a complete, read-only public Cedar Studio landing page introducing the studio, both rooms, class styles, and pass packs, backed by full local seed data and a day-and-style filterable weekly timetable with exact live availability labels and zero private member exposure.

**From:** CEDR-4, Design base (docs/1.md), Brief (docs/2.md), CEDR-3 foundation

## Scope
- **In:** Warm Cedar visual identity for phone (320px–375px) and desktop (1280px); local server-side persistence pre-populated on first run with realistic, idempotent seed data (Sun Room with 10 spots, Timber Room with 6 spots, 4 instructors, 80 regular members, 3 pass packs, and multi-week classes across Pilates, Yoga, and Mobility covering open, nearly-full, full-with-waitlist, past, and cancelled sessions); public landing page introducing Cedar Studio, both rooms, all three class styles, and all three transparent pass packs (Drop-in 1 class / 14 days / $28; 5-Pack 5 classes / 45 days / $125; 10-Pack 10 classes / 90 days / $220); live weekly timetable with week navigation and day, class style, and room filtering displaying title, instructor, room, time, duration, and live availability ("X spots left", "Full — Waitlist open", "Closed", or "Cancelled"); strict privacy guarantee hiding all private member names and codes from public UI and timetable responses; preservation of existing foundation API routes for health, persisted sessions, room/discipline filtering, and protected manager access (`403`).
- **Out:** Member sign-in UI, demo member switcher, booking or waitlist buttons and write mutations, member dashboards, studio manager screens and manager mutations, online payments, external email/SMS notifications, and self-service account registration.

## Constraints
- Must render cleanly with zero horizontal overflow at phone (320px–375px) and desktop (1280px) widths, with at least 44px touch targets on interactive controls.
- All colours, fonts, and radii must come exclusively from the Warm Cedar design tokens in `DESIGN.md` / `src/tokens.css`, supporting both light and dark color schemes and reduced-motion preferences.
- All studio data must live in local server-side persistence with zero paid external services; seeding must run automatically when empty and remain idempotent across restarts.
- Room capacities (Sun Room: 10 spots; Timber Room: 6 spots) must never be exceeded in seeded data, and no two non-cancelled seeded classes may overlap in the same room or with the same instructor.
- Single local studio timezone governs all class dates, start times, week boundaries (Monday–Sunday), and past/started cutoffs.
- Zero private member names or member codes may be displayed on the public page or returned by public timetable endpoints.

## Behaviour
A visitor opens Cedar Studio on a phone or desktop without signing in.

1. **Header and orientation:** At the top sits the Cedar Studio wordmark and emblem alongside simple jump links to the studio overview, rooms, class styles, weekly timetable, and class packs. There is no sign-in prompt, member dashboard link, or manager control.
2. **Studio introduction:** A calm sunlit hero introduces Cedar Studio as a neighborhood Pilates, Yoga, and Mobility studio at 418 Alder Street with two small-group rooms and live openings viewable without signing in, plus a single primary button that scrolls straight to the weekly timetable.
3. **Our rooms:** Below the introduction, two side-by-side cards on desktop (stacked on phone) introduce the studio's two spaces: **Sun Room** (10 spots, south windows and cork floor) and **Timber Room** (6 spots, warm cedar walls for intimate small-group sessions).
4. **Class styles:** Next, three concise cards introduce the studio's disciplines — **Pilates**, **Yoga**, and **Mobility** — explaining what visitors can expect in each style.
5. **Live weekly timetable:** The main section displays the current Monday–Sunday week in local studio time, with a week date-range bar featuring **Prev** and **Next** buttons (plus a **This week** shortcut whenever viewing another week). Directly beneath sit filter controls:
   - A **day filter** offering **All days** (selected by default) and each of the seven days of the displayed week (weekday and date). Stepping to another week resets the day filter to **All days** so visitors see the full newly chosen week.
   - A **class style filter** offering **All styles**, **Pilates**, **Yoga**, and **Mobility**.
   - A **room filter** offering **All rooms**, **Sun Room (10 spots)**, and **Timber Room (6 spots)**.
   All active filters combine together. Classes appear grouped under clear day headings (highlighting **Today** on the current date) and ordered chronologically by start time. Each class row shows its start time and duration, class title, style and instructor name, room name and capacity, and a live availability pill:
   - **Open** (3 or more spots left): calm green pill reading `"X spots left"`.
   - **Nearly full** (1 or 2 spots left): warm amber pill reading `"2 spots left"` or `"1 spot left"`.
   - **Full with waitlist** (0 spots left, upcoming): neutral stone pill reading `"Full — Waitlist open"`.
   - **Past / started** (at or after class start time, not cancelled): subdued row with neutral pill reading `"Closed"`.
   - **Cancelled** (studio cancelled, whether upcoming or past): subdued row with muted clay pill reading `"Cancelled"`.
   Rows are read-only — no booking or waitlist action buttons appear. While the schedule loads, a calm skeleton placeholder appears. If the schedule fails to load, a clear error message offers **Try again**. If no classes match the chosen week or filters, an empty-state message explains what happened and offers **Reset filters** to return to the current week with all filters cleared.
6. **Transparent pass packs:** Below the timetable, three clear pack cards present every pack option side by side on desktop (stacked on phone): **Drop-in** (1 class · Valid 14 days · $28), **5-Pack** (5 classes · Valid 45 days · $125), and **10-Pack** (10 classes · Valid 90 days · $220), accompanied by plain-language studio notes explaining that passes are paid in person at the studio desk, pass validity is checked on the date of class, and cancellations at least 6 hours before start are refunded.
7. **Footer:** A quiet footer repeats the studio address, both rooms, and the in-person payment note. Nowhere on the page does any regular member's name or code appear.

```mermaid
stateDiagram-v2
  [*] --> Cancelled : AC-3 (studio cancelled)
  [*] --> Closed : AC-3 (not cancelled, at or after start time)
  [*] --> FullWaitlist : AC-3 (upcoming, 0 spots left)
  [*] --> NearlyFull : AC-3 (upcoming, 1–2 spots left)
  [*] --> Open : AC-3 (upcoming, 3+ spots left)
  Open --> NearlyFull : AC-3 (spots drop to 1–2)
  NearlyFull --> FullWaitlist : AC-3 (last spot taken)
  Open --> Closed : AC-3 (start time reached)
  NearlyFull --> Closed : AC-3 (start time reached)
  FullWaitlist --> Closed : AC-3 (start time reached)
  Open --> Cancelled : AC-3 (studio cancels)
  NearlyFull --> Cancelled : AC-3 (studio cancels)
  FullWaitlist --> Cancelled : AC-3 (studio cancels)
```

**UI:** reuses `TimetableScreen`, `AppFrame`, `FilterChip`, `StatusPill`, `Message`, `Button`, `Skeleton`, and Warm Cedar design tokens (`DESIGN.md`) · new none (day filter reuses `FilterChip`; rooms, class styles, and pass pack sections compose existing Warm Cedar card surfaces and typography; starter `SignInDialog` and placeholder row booking buttons are removed from the public screen until CEDR-5 and Unit 2).

## Acceptance criteria

### AC-1 Local server-side persistence starts pre-populated with realistic, invariant-safe Cedar Studio seed data and stays idempotent across restarts
- Kind: new
- Check: test
- Observe: Local database file on startup and restart, and `GET /api/timetable` responses for previous, current, and upcoming weeks

| # | Given | When | Then |
|---|---|---|---|
| 1.1 | An empty local database path | The server starts for the first time | Persistence contains 2 rooms (`Sun Room` capacity 10, `Timber Room` capacity 6), 4 instructors (`Hannah Okafor`, `Tomasz Zielinski`, `Mei-Ling Zhou`, `Claire Brennan`), 80 regular members (including `CEDAR-NK42` Nadia Kowalski, `CEDAR-DB18` Devon Brooks, `CEDAR-PR09` Priya Ramanathan), and 3 pass packs (`Drop-in` 1/$28/14d, `5-Pack` 5/$125/45d, `10-Pack` 10/$220/90d) |
| 1.2 | A freshly seeded server | Querying `GET /api/timetable` for the previous, current, and upcoming weeks | Current and upcoming weeks both contain classes across `Pilates`, `Yoga`, and `Mobility` in both rooms; across the seeded schedule there is at least one upcoming `open` (>=3 spots left), one upcoming `nearly-full` (1–2 spots left), one upcoming `full-with-waitlist` (`booked = capacity`, `waitlisted > 0`), one `cancelled`, and one `past` (`started = true`) session |
| 1.3 | A freshly seeded server | Inspecting all seeded classes | Every class satisfies `0 <= booked <= room.capacity`, `waitlisted > 0` only when `booked = room.capacity`, and no two non-cancelled classes overlap in the same room or with the same instructor |
| 1.4 | A database already seeded on first startup | The server restarts a second time pointing at the same database file | Record counts for rooms (2), instructors (4), members (80), packs (3), and classes remain identical with zero duplicates |

### AC-2 The public landing page presents Cedar Studio, its two rooms, all three class styles, and all three pass packs without exposing sign-in, booking, waitlist, member, or manager controls
- Kind: new
- Check: test
- Observe: Public landing page

| # | Given | When | Then |
|---|---|---|---|
| 2.1 | A signed-out visitor | Opens the public landing page | Page displays Cedar Studio introduction (`418 Alder Street`), both rooms (`Sun Room` with `10` spots and `Timber Room` with `6` spots), all three class styles (`Pilates`, `Yoga`, `Mobility`), and all three pass packs (`Drop-in` 1 class / 14 days / `$28`, `5-Pack` 5 classes / 45 days / `$125`, `10-Pack` 10 classes / 90 days / `$220`) with in-person payment note |
| 2.2 | A signed-out visitor | Inspects header, timetable rows, and footer of the public landing page | Zero sign-in buttons or dialogs, zero `Book spot` or `Join waitlist` buttons, zero member dashboard links, and zero studio manager links are rendered |

### AC-3 Each weekly timetable entry displays class title, instructor, room, local start time, duration, and live availability status following exact state precedence and wording
- Kind: new
- Check: test
- Observe: Public landing page weekly timetable and `GET /api/timetable` response

| # | Given | When | Then |
|---|---|---|---|
| 3.1 | Upcoming non-cancelled classes in Sun Room (capacity 10) and Timber Room (capacity 6) | Rendered in the weekly timetable | Each entry shows title (e.g. `Morning Mat Pilates`), instructor (`Hannah Okafor`), room (`Sun Room`), start time (`07:30`), duration (`55 min`), and availability label: `4` booked in Sun Room shows `"6 spots left"` (`open` tone); `8` booked in Sun Room shows `"2 spots left"` (`low` tone); `5` booked in Timber Room shows `"1 spot left"` (`low` tone, singular) |
| 3.2 | An upcoming non-cancelled class in Timber Room with `6` booked (capacity `6`) and `2` waitlisted | Rendered in the weekly timetable | Availability pill displays `"Full — Waitlist open"` (`wait` tone) |
| 3.3 | A non-cancelled class whose start time equals or precedes the current local studio date-time | Rendered in the weekly timetable | Availability pill displays `"Closed"` (`wait` tone) |
| 3.4 | A cancelled class, both when upcoming and when its original start time has already passed | Rendered in the weekly timetable | Availability pill displays `"Cancelled"` (`cancel` tone) rather than `"Closed"` or spots left |

### AC-4 Visitors can navigate across weeks and filter the live weekly timetable by day, class style, and room, with a clear recovery path when no classes match
- Kind: new
- Check: test
- Observe: Public landing page weekly timetable and `GET /api/timetable` response

| # | Given | When | Then |
|---|---|---|---|
| 4.1 | A visitor on the default current-week timetable | Selects a specific day chip (e.g. Wednesday of the current week) or requests `GET /api/timetable?week=<monday>&day=<wednesday>` | Only classes on that exact date are returned and displayed |
| 4.2 | A visitor with a specific day selected | Also selects class style `Pilates` (and optionally room `Sun Room`) | Only classes matching all active filters (date AND `Pilates` AND selected room) are shown |
| 4.3 | A visitor with a specific day selected in the current week | Clicks `Next` week (and clicks `Next` a second time, then clicks `This week` or `Prev`) | The week header shifts by 7 days per step, day filter resets to `All days` on week change, and `This week` returns to the current Monday–Sunday week |
| 4.4 | A visitor navigates to a week with no scheduled classes (e.g. `2025-01-06`) or selects a day/style combination with 0 matches, or passes a malformed `week` query | Views the timetable or receives `GET /api/timetable` | Empty combinations show the `Message` empty state with a `Reset filters` button that restores the current week and clears all filters; a malformed `week=not-a-date` falls back safely to the current week |

### AC-5 No private member name or member code ever appears on the public landing page or in public timetable API responses
- Kind: new
- Check: test
- Observe: Public landing page DOM and `GET /api/timetable` responses across previous, current, and upcoming weeks

| # | Given | When | Then |
|---|---|---|---|
| 5.1 | Local persistence seeded with 80 regular members (including `Nadia Kowalski` / `CEDAR-NK42`, `Devon Brooks` / `CEDAR-DB18`, `Priya Ramanathan` / `CEDAR-PR09`, and all 77 other members) | Requesting `GET /api/timetable` across previous, current, and upcoming weeks (including full-with-waitlist and past classes) | Serialized JSON contains 0 of the 80 member names and 0 `CEDAR-` member codes; only public instructor names (`Hannah Okafor`, `Tomasz Zielinski`, `Mei-Ling Zhou`, `Claire Brennan`) appear on class rows |
| 5.2 | The public landing page rendered in a browser with seeded classes loaded | Scanning all visible and hidden text in the document | 0 of the 80 regular member names and 0 `CEDAR-` member codes appear anywhere in the rendered page |

### AC-6 The public landing page and weekly timetable present the Warm Cedar visual identity cleanly with no horizontal overflow at phone (320px–375px) and desktop (1280px) widths
- Kind: new
- Check: visual
- Observe: Public landing page rendered at 320px, 375px, and 1280px viewports

| # | Given | When | Then |
|---|---|---|---|
| 6.1 | Public landing page loaded at `320px` and `375px` viewport widths | Scrolling from header through hero, rooms, class styles, weekly timetable, pass packs, and footer | Zero horizontal page overflow (`scrollWidth <= innerWidth`), sections stack cleanly, day/style chips wrap or scroll cleanly within their container without clipping, and every interactive filter/navigation control meets at least 44px height |
| 6.2 | Public landing page loaded at `1280px` desktop width | Viewing the full landing page and timetable | Warm Cedar palette (`#F6F2EB` linen background, `#FFFDF9` cards, `#221E1A` ink, `#954629` terracotta accent, serif headings) and distinct semantic availability pills (`open`, `low`, `wait`, `cancel`) with text labels render cleanly with balanced multi-column grids for rooms, styles, timetable rows, and pass packs |

### AC-7 Existing foundation API routes for health, persisted member sessions, room and discipline filtering, and protected manager access continue to work without regression
- Kind: keep
- Check: test
- Observe: `GET /api/health`, `/api/session`, `GET /api/timetable`, and `/api/manager/*` responses

| # | Given | When | Then |
|---|---|---|---|
| 7.1 | A running server | Calling `GET /api/health`, `GET /api/manager/classes`, and `GET /api/nothing` | `/api/health` returns `200` `{ "ok": true }`, `/api/manager/classes` returns `403` with `{ "error": "Studio Manager access requires a manager code." }`, and `/api/nothing` returns `404` with `{ "error": "Not found." }` |
| 7.2 | A server backed by a file-based database | Signing in via `POST /api/session` with `{ "code": " cedar-nk42 " }`, restarting the server on the same database file, checking `GET /api/session` with the returned cookie, and calling `DELETE /api/session` | Sign-in returns `201` with `Nadia Kowalski` (`CEDAR-NK42`), session persists across restart, invalid codes (`"  "`, `"INVALID"`) return `400`, unknown code (`"CEDAR-ZZZZ"`) returns `401`, and sign-out clears the session back to `{ "member": null }` |
| 7.3 | A seeded server | Calling `GET /api/timetable?discipline=Mobility&room=timber` | Response returns `200` with only `Mobility` classes in `Timber Room` (`roomId = "timber"`) |

## Not covered
- Lightweight member sign-in UI, demo member switcher, Member Area pass pack balances & credit history, and protected Studio Manager access UI (CEDR-5).
- Member class booking, soonest-expiring pass selection, concurrent last-spot locking, and 6-hour cancellation refund/forfeit flows (Unit 2).
- Waitlist join/leave actions, FIFO automatic promotion with eligibility/conflict skipping, and in-app Member Notices (Unit 3).
- Studio Manager class creation, rescheduling, cancellation, door attendance check-in, member directory/pass grants, and pass freeze management (Units 4–7).
- Online card payments, invoicing, email/SMS notifications, and self-service account registration (excluded by brief).
