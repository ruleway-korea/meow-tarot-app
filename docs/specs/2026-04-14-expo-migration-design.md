# Meow Tarot Expo Migration Design

## Summary

This document defines the migration of `meow-tarot` into `meow-tarot-app` as a standalone Expo application.

The migration includes:
- User-facing functionality
- Visual design
- Copy and localization
- Navigation flow
- Backend integration boundaries

This is not a redesign project. The target outcome is an Expo app that preserves the existing mobile web product as closely as possible while replacing the implementation with Expo and React Native.

## Product Goal

`meow-tarot-app` must become the Expo-based app version of `meow-tarot`.

Core goals:
- Preserve the current user experience of the mobile web product
- Rebuild the app using Expo-native structure
- Keep the web product operating without regressions
- Prepare the app for Android-first store release
- Avoid a second large design pass after migration

Non-goals:
- Redesigning the product UI
- Keeping Capacitor compatibility
- Migrating admin screens into the app
- Shipping push notifications in the first release
- Reusing web CSS directly inside Expo

## Scope

Included in the first app release:
- Home
- Login
- Signup
- Reading theme selection
- Card selection
- Chat-based reading
- Reading results
- History list and history detail
- Pricing and credits
- My page
- Talisman
- Encyclopedia
- Terms and privacy screens
- Full `ko`, `en`, `vi` localization support

Excluded from the first app release:
- `ops` admin area
- Capacitor code and native wrappers
- Web SEO features
- Service worker and PWA install flows
- Web ads
- Web PayPal UI
- Push notifications

## Migration Principle

The migration must preserve design and flow, not merely business logic.

Design preservation is a hard requirement:
- Screen hierarchy must remain familiar to current users
- Layout composition must remain visually equivalent to the web product
- Color, spacing, card proportions, typography hierarchy, and atmosphere must be retained
- User-facing text and translation keys should remain aligned with the existing product

Implementation freedom exists only below the visual and behavioral surface:
- Web implementation details may change
- CSS may be replaced
- Routing internals may change
- State and API boundaries may be reorganized

If there is a conflict between "native reinterpretation" and "web-faithful reproduction," the default decision is to match the existing web product.

## Target Stack

The app stack is fixed as follows:

- Framework: `Expo`
- UI runtime: `React Native`
- Routing: `expo-router`
- Language: `TypeScript`
- State management: `zustand`
- Auth provider: `@supabase/supabase-js`
- Secure session storage: `expo-secure-store`
- General local persistence: `@react-native-async-storage/async-storage`
- Image rendering: `expo-image`
- Networking: `fetch`-based app API client
- Build and release: `EAS Build`
- Commerce: Android `Google Play Billing` for first release, iOS `Apple IAP` as follow-up

## Expo Skills Usage

The migration should explicitly follow the installed Expo skills as working constraints.

### `building-native-ui`

Use this as the default UI architecture rule set.

Apply it to:
- Expo Router route structure
- Stack and modal organization
- Safe area handling
- Scroll containers
- Native screen composition
- File naming and route layout rules

Important interpretation for this project:
- The skill is used to reproduce the existing product faithfully in Expo
- It is not used as permission to redesign screens into a more generic native UI

### `native-data-fetching`

Use this to define:
- App API client structure
- Loading and error handling behavior
- Fetch boundaries between app and backend
- Possible client-side caching rules

### `expo-dev-client`

Use this for flows that exceed Expo Go:
- Deep link auth return flows
- In-app purchase testing
- Native behavior validation

### `expo-deployment`

Use this to define:
- EAS setup
- Android-first release workflow
- Internal test distribution
- Store submission preparation

## Repository Boundary

There are two products after migration:

1. `meow-tarot`
- Existing web product
- Remains operational
- Keeps current web routes and web-specific experiences

2. `meow-tarot-app`
- New standalone Expo app
- Uses React Native UI
- Has its own runtime, build, release, and native app configuration

This migration must not convert `meow-tarot` into the app codebase.
The app is a sibling product, not a mode inside the web app.

## High-Level Architecture

`meow-tarot-app` should use this structure:

```text
meow-tarot-app/
  app/
    _layout.tsx
    (tabs)/
      _layout.tsx
      index.tsx
      reading/
      history/
      my/
    auth/
    pricing/
    talisman/
    encyclopedia/
    modal/
  src/
    components/
    features/
      auth/
      reading/
      history/
      pricing/
      talisman/
      encyclopedia/
      home/
      my/
    services/
    stores/
    lib/
    theme/
    constants/
    types/
    i18n/
  assets/
  docs/
```

Responsibilities:
- `app/`: Expo Router route files only
- `src/components/`: cross-feature UI building blocks
- `src/features/`: screen and domain-specific UI + logic
- `src/services/`: API and domain service entry points
- `src/stores/`: Zustand stores
- `src/lib/`: foundational utilities such as storage, env, auth helpers, deep link helpers
- `src/theme/`: visual tokens and primitives used to preserve design
- `src/i18n/`: localization bootstrap using existing translation assets

## Design Preservation Architecture

The existing web product must be treated as the visual source of truth.

### Step 1: Extract design tokens

The following must be defined in app theme modules before major screen migration:
- Background colors and layered surfaces
- Accent and semantic colors
- Typography scale
- Spacing scale
- Border radius scale
- Border and shadow treatments
- Overlay and modal surface styling
- Reusable screen padding rules

### Step 2: Build UI primitives

The following Expo primitives must be created to match the web product:
- Primary button
- Secondary button
- Ghost button
- Card container
- Glass or mystical background panel equivalent
- Text input and textarea equivalent
- Modal shell
- Toast shell
- Badge or pricing chip
- Screen background wrapper
- Localized typography wrappers

### Step 3: Rebuild screens from primitives

Each migrated screen must use the shared tokens and primitives first.
Avoid screen-local styling that drifts from the web source.

### Step 4: Compare against the current mobile web

During implementation, each migrated screen should be validated against:
- Layout composition
- Visual hierarchy
- Copy placement
- Card image treatment
- CTA placement
- Language switching behavior

## Feature Mapping

The target app must map the current user-facing product into Expo features.

### Home
- Preserve hero, promotional sections, and primary CTA flow
- Preserve visual atmosphere and brand identity

### Reading Flow
- Theme selection
- Spread selection
- Card selection
- Chat reading
- Result display

The reading flow must remain recognizable and continuous across screens.

### History
- History list
- Session detail
- Saved reading access

### Pricing and Credits
- Preserve pricing presentation style
- Replace payment execution path underneath with app commerce flow

### My Page
- Account state
- Credits
- Saved items
- Navigation into history and profile-adjacent flows

### Talisman
- Preserve generation flow and result presentation
- Rebuild UI in React Native while maintaining current visual identity

### Encyclopedia
- Preserve reading/reference browsing function
- Preserve layout rhythm and content readability

## Localization Strategy

The app must support `ko`, `en`, and `vi` from the first release.

Rules:
- Reuse existing message files from the web product
- Keep translation key structure as stable as possible
- Do not reproduce Next.js locale routing behavior
- App locale must be managed by app state and persisted locally
- Screen text, labels, pricing copy, and result content must remain aligned with the web product

The app should adopt:
- Shared message JSON files where possible
- A small app i18n layer to replace `next-intl` runtime dependencies

## Authentication Design

Authentication remains based on Supabase.

However, the app must not reuse the web's cookie-centered browser assumptions.

App auth design:
- Use Supabase auth directly in the Expo app
- Persist session securely in app storage
- Restore session on app launch
- Support auth return via deep link or app scheme
- Centralize auth state in a dedicated store

Design requirement:
- User-visible auth flow should remain equivalent to the web product
- Technical implementation may differ underneath

## Backend and API Boundary

The app must avoid coupling to web UI routes or legacy app wrappers.

### API policy

- `meow-tarot-app` should use app-oriented backend entry points
- The web product must continue using its existing web entry points without regression
- Server-side business logic should be shared where possible
- App transport and web transport may differ

### Backend rule

- Do not treat `supabase edge functions` as the primary app architecture
- Prefer web backend or shared backend logic exposed through app-specific API entry points

### App-facing API domains

The app will need explicit API coverage for:
- Auth session bootstrap and refresh
- Reading creation and result retrieval
- History list and detail
- Pricing and purchasable product mapping
- Purchase validation and credit application
- Profile and account-related data
- Talisman-related requests

## Payment Design

Payment behavior must diverge internally while preserving product presentation externally.

Rules:
- Web keeps PayPal
- App uses in-app purchases
- App pricing screen should still look like the current product
- App product catalog must map store products into the existing credit/package model

Server needs:
- Purchase verification
- Credit granting
- Transaction source classification

Transaction sources should distinguish at least:
- Web PayPal
- App Android IAP
- App iOS IAP

## Data Reuse Policy

These assets should be reused where practical:
- `messages/*.json`
- Tarot card data JSON
- Credit constants and package concepts
- Tarot card image assets
- Brand assets and logos

These should be rewritten or excluded:
- Capacitor utilities
- Next.js route-specific code
- `next-intl` route helpers
- Web-only CSS and Tailwind layout implementation
- Web navbar/footer assumptions
- Admin UI
- PWA install prompts
- Web ad integration
- Web PayPal components

## Navigation Design

The app should use Expo Router with a user-facing structure that preserves the existing mental model.

Recommended root structure:
- Tabs for primary destinations
- Stack navigation for deep feature flows
- Modal or sheet presentations only where they do not disrupt the original product flow

Default tab destinations:
- Home
- Reading
- History
- My

Stack-only destinations:
- Login
- Signup
- Result
- Pricing
- Talisman
- Encyclopedia
- Terms
- Privacy

The route structure must support the existing content architecture rather than forcing a new one.

## Development and Validation Strategy

Implementation should proceed in this order:

1. Create app foundation
- Expo Router setup
- TypeScript aliases
- env handling
- app config and EAS baseline

2. Establish design system
- Extract tokens
- Build primitives
- Validate visual fidelity against web screens

3. Establish core runtime services
- Supabase app client
- Secure session storage
- Local settings storage
- Localization bootstrap
- App API client

4. Migrate core user flows
- Home
- Auth
- Reading
- Result
- History

5. Migrate secondary user flows
- Pricing
- My page
- Talisman
- Encyclopedia

6. Add app commerce
- Android IAP flow
- Purchase verification path
- Credit synchronization

7. Prepare release
- Icons and splash
- Android internal testing
- EAS build and app metadata

## Testing and Acceptance Criteria

The migration is successful only if all of the following hold:

- Key user screens look materially identical to the current mobile web version
- `ko`, `en`, and `vi` all function across migrated screens
- Existing web product behavior remains intact
- Expo app can authenticate users reliably
- Reading flow works end-to-end in the app
- History works end-to-end in the app
- App pricing UI works and app purchase integration can be validated on Android
- The app is buildable through EAS for Android internal testing

Validation must include:
- Side-by-side visual comparison against mobile web
- Functional verification for auth, reading, history, and localization
- Native testing for deep links and in-app purchase flows

## Risks

Primary risks:
- Web visual fidelity may drift if tokens are not extracted before screen migration
- Direct reuse of web component logic may bring hidden DOM assumptions into app code
- Existing backend boundaries are mixed and may need cleanup before app integration stabilizes
- Payment migration is structurally separate from web payment and can create model mismatch if not mapped early
- Localization may regress if translation keys are changed instead of reused

Mitigations:
- Define theme tokens before migrating major screens
- Rebuild UI from Expo primitives instead of copying web implementation details
- Freeze existing translation keys where possible
- Separate app purchase model from web payment transport early
- Keep backend entry points explicit for app use

## Final Architectural Decision

The project will proceed as a design-faithful Expo migration.

That means:
- The visual result must match the current mobile web product
- The implementation must follow Expo-native structure
- The web product remains independent
- App-specific infrastructure is allowed underneath
- Redesign is explicitly out of scope for this migration
