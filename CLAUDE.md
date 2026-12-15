# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**RideDemo**: a mini rideshare app built in 9 days (2026-12-08 to 2026-12-16) to prepare for a React Native / Expo developer role at a rideshare startup (meeting 2026-12-17). The goal is depth, not breadth: the user must be able to explain every line (maps, GPS, routing, ETA, rider/driver flows, Firebase, Stripe, Android builds).

It is also a rehearsal for a real app the user plans to ship on the **Google Play Store**, so treat release concerns as in scope for planning: EAS production builds (AAB), app signing, Play Console background-location declaration and prominent disclosure, privacy policy, and the Data safety form.

**Current state:** documentation and planning phase. No app code has been written yet. The app gets scaffolded only when the user asks for that phase.

## Stack

| Area | Choice |
|------|--------|
| App | Expo (latest SDK) + Expo Router + TypeScript (`strict`) |
| Maps / location | `react-native-maps`, `expo-location` (install with `npx expo install` so versions match the SDK) |
| Auth / data | Firebase Auth (anonymous only, no real sign-up) + Firestore |
| Backend | Firebase Cloud Functions (2nd gen, TypeScript), confirmed 2026-12-08. Deploying needs the Blaze plan; the Firebase Emulator Suite covers local dev. |
| Routing / ETA | Google Routes API, called only through the backend |
| Payments | Stripe, test mode |
| Builds | EAS Build for Android (background location needs a dev/EAS build; Expo Go is enough for foreground-only work) |
| Tests | Jest (`jest-expo`) for pure logic; React Native Testing Library for 1 or 2 screens; `@firebase/rules-unit-testing` against the emulator |
| Other decided packages | Firebase JS SDK + `@react-native-async-storage/async-storage` (auth persistence), `@stripe/stripe-react-native` (PaymentSheet), `zod` (function inputs), Prettier + `eslint-config-prettier`. No state library (React state + context + Firestore listeners). Region `us-central1` for Firestore and Functions |

Must run on the user's Android phone (Expo Go until a feature needs a native build).

## Planned architecture

### App layout

```
src/app/            Expo Router routes only: thin screens that compose features (where the SDK 58 template puts them; decided 2026-12-14)
src/features/<f>/   feature modules (map, rider, driver, trip, payments)
src/hooks/          shared hooks, e.g. useCurrentLocation
src/services/       Firebase, backend API client, location streaming
src/lib/            pure TS (state machine, throttle, fare, shared types); no React/Expo/Firebase imports
src/config/         env/config access (only EXPO_PUBLIC_* values, nothing secret)
functions/          Cloud Functions (TypeScript)
```

`src/lib/` is the single source of shared code. A prebuild script copies it into `functions/src/shared/` (generated; never edit it by hand; whether to gitignore it is decided at scaffold time). There is no npm workspace.

Fare: `max(600, 250 + 120 × km + 30 × minutes)` in integer USD cents. Pricing is upfront, so the captured amount equals the estimate.

### Screens

1. Role select: Rider or Driver (anonymous auth)
2. Location permission: explain why, handle denied
3. Rider home: live map, tap to pick destination, route preview with ETA + fare estimate, Request Ride
4. Rider trip: status banner, live driver marker, ETA countdown, cancel
5. Driver home: online/offline toggle, incoming request card (accept/decline)
6. Driver trip: route to pickup then dropoff; Arrived / Start Trip / Complete Trip; streams location to Firestore
7. Trip complete: fare summary + payment status (both roles)

### Backend and data

- **Routes endpoint** proxies the Google Routes API. The API key lives only on the server.
- **Payments:** create a PaymentIntent with `capture_method: manual` at ride request, capture on trip completion, verify Stripe webhook signatures.
- **Firestore collections:** `users`, `trips` (+ `statusHistory` subcollection), `driverLocations`, `stripeEvents` (webhook idempotency). Only Cloud Functions write trip status.
- **Trip statuses** (confirmed 2026-12-08): `searching` → `accepted` → `arrived` → `in_progress` → `completed`, plus `cancelled`. No `expired`: a request no driver accepts is cancelled with `cancelledBy: 'system'`, `cancelReason: 'no_driver'`. The full model is in the vault's `Database/` folder.
- **Simulated driver mode:** a fake driver that drives the route, so the app can be demoed by one person. A rider-started callable `simulateDriver`, built only after the two-phone flow (a friend as the second real user) works.
- **Background location:** the demo uses foreground location only; background location is a later phase that needs a dev build.
- **Pricing:** upfront. The final fare equals the estimate, because a manual capture can't exceed the authorized amount.

## Rules

- No API keys or secrets in the client. Secrets go in `.env` files that are gitignored. Anything prefixed `EXPO_PUBLIC_` is bundled into the app and is therefore public.
- Throttle driver location writes on **both** time and distance, and throttle ETA recalculations. Explain the cost tradeoff (Firestore writes and Routes API calls are billed per call).
- Every screen handles loading, error, and permission-denied states.
- Unit test pure logic with Jest: trip state transitions, throttling, fare calculation. Keep that logic in plain TS modules with no React/Expo imports so it is testable.
- Small, clear commits.
- Build only the scope the user asks for that day. Ask before adding a package or making a big decision (library choice, backend choice, data model change).
- After each task: explain what was done, how and why, and list every file created or edited. The user has to defend all of it in an interview.

## Workflow

The user works in tickets. Before coding a feature, draft a ticket in the docs vault with goal, scope, acceptance criteria, and a C4 diagram (Mermaid), then refine it with the user before building.

## Documentation vault

An Obsidian vault for this project lives **outside this repo** at `C:\Users\mbg91918\RideDemo-Docs`. Architecture diagrams use the C4 model, and the Mermaid styling must match the existing vaults exactly (see `VIP-Docs/SystemDesign/C4-Diagrams/00-C4-Overview.md` for the init line and palette). It follows the conventions of the user's existing vaults, `C:\Users\mbg91918\VIP-Docs` and `C:\Users\mbg91918\Smart-Clothing-Docs`:

- `PascalCase_Underscores.md` file names, `[[wiki-links]]`, YAML frontmatter on tickets and logs, a `## Related Notes` section at the end of each note.
- Tickets `T-NNN_Short_Title.md` from a `_Templates/` ticket template, indexed in a `Tickets/README.md` table; multi-phase work uses a master ticket plus `T-NNN-Px_*.md` phase write-ups.
- C4 diagrams numbered `NN-Name.md`, Mermaid with the shared init line and palette; anything not built yet is labeled *(planned)* and drawn gray and dashed.
