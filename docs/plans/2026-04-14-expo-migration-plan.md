# Meow Tarot Expo Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `meow-tarot-app` as a standalone Expo application that reproduces the current `meow-tarot` mobile web experience, preserves `ko/en/vi` support, and is ready for Android-first internal store testing.

**Architecture:** The app is a separate Expo Router codebase with React Native UI, shared content assets, and app-specific runtime services. The visual result must stay aligned with the current mobile web product, while auth, storage, app navigation, and commerce are rebuilt for native app requirements. Web remains operational and app-facing backend entry points are treated separately from the web UI layer.

**Tech Stack:** Expo, React Native, Expo Router, TypeScript, Zustand, expo-image, @supabase/supabase-js, expo-secure-store, @react-native-async-storage/async-storage, EAS Build, Android IAP

---

## File Structure Map

### App shell and config
- Create: `app/_layout.tsx`
- Create: `app/(tabs)/_layout.tsx`
- Create: `app/(tabs)/index.tsx`
- Create: `app/(tabs)/reading/index.tsx`
- Create: `app/(tabs)/history/index.tsx`
- Create: `app/(tabs)/my/index.tsx`
- Create: `app/auth/login.tsx`
- Create: `app/auth/signup.tsx`
- Create: `app/reading/theme.tsx`
- Create: `app/reading/select.tsx`
- Create: `app/reading/chat.tsx`
- Create: `app/reading/result.tsx`
- Create: `app/pricing/index.tsx`
- Create: `app/history/[sessionId].tsx`
- Create: `app/talisman/index.tsx`
- Create: `app/encyclopedia/index.tsx`
- Create: `app/legal/terms.tsx`
- Create: `app/legal/privacy.tsx`
- Modify or create: `app.json`
- Modify or create: `package.json`
- Modify or create: `tsconfig.json`
- Modify or create: `babel.config.js`
- Modify or create: `eslint.config.js` or Expo-equivalent lint config

### Shared app runtime
- Create: `src/lib/env.ts`
- Create: `src/lib/supabase.ts`
- Create: `src/lib/storage/secure-store.ts`
- Create: `src/lib/storage/preferences.ts`
- Create: `src/lib/deeplink.ts`
- Create: `src/lib/i18n/index.ts`
- Create: `src/lib/i18n/provider.tsx`
- Create: `src/lib/api/client.ts`
- Create: `src/lib/api/errors.ts`
- Create: `src/stores/auth-store.ts`
- Create: `src/stores/app-settings-store.ts`
- Create: `src/stores/reading-store.ts`
- Create: `src/stores/history-store.ts`

### Design system
- Create: `src/theme/tokens/colors.ts`
- Create: `src/theme/tokens/spacing.ts`
- Create: `src/theme/tokens/typography.ts`
- Create: `src/theme/tokens/radius.ts`
- Create: `src/theme/tokens/shadows.ts`
- Create: `src/theme/index.ts`
- Create: `src/components/primitives/screen.tsx`
- Create: `src/components/primitives/button.tsx`
- Create: `src/components/primitives/card.tsx`
- Create: `src/components/primitives/input.tsx`
- Create: `src/components/primitives/modal-shell.tsx`
- Create: `src/components/primitives/badge.tsx`
- Create: `src/components/primitives/heading.tsx`
- Create: `src/components/primitives/localized-text.tsx`

### Feature modules
- Create: `src/features/home/`
- Create: `src/features/auth/`
- Create: `src/features/reading/`
- Create: `src/features/history/`
- Create: `src/features/pricing/`
- Create: `src/features/my/`
- Create: `src/features/talisman/`
- Create: `src/features/encyclopedia/`

### Assets and shared content
- Create or copy: `assets/images/`
- Create or copy: `assets/cards/`
- Create: `src/constants/credit-packages.ts`
- Create: `src/constants/credit-costs.ts`
- Create: `src/types/reading.ts`
- Create: `src/types/history.ts`
- Create: `src/types/auth.ts`
- Create: `src/types/pricing.ts`
- Create or copy: `src/i18n/messages/ko.json`
- Create or copy: `src/i18n/messages/en.json`
- Create or copy: `src/i18n/messages/vi.json`
- Create or copy: `src/data/tarot-data.json`
- Create or copy: `src/data/tarot-data-full.json`

### Tests
- Create: `tests/theme/tokens.test.ts`
- Create: `tests/i18n/messages.test.ts`
- Create: `tests/auth/session-storage.test.ts`
- Create: `tests/api/client.test.ts`
- Create: `tests/navigation/routes.test.ts`
- Create: `tests/reading/reading-store.test.ts`
- Create: `tests/history/history-store.test.ts`
- Create: `tests/pricing/product-mapping.test.ts`

## Task 1: Bootstrap The Expo App Shell

**Files:**
- Create or modify: `package.json`
- Create or modify: `app.json`
- Create or modify: `tsconfig.json`
- Create or modify: `babel.config.js`
- Create or modify: `app/_layout.tsx`
- Create or modify: `app/(tabs)/_layout.tsx`
- Test: `tests/navigation/routes.test.ts`

- [ ] **Step 1: Write the failing route structure test**

Create `tests/navigation/routes.test.ts` asserting the expected route map exists as source files.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- tests/navigation/routes.test.ts`

Expected: FAIL because the Expo route files do not exist yet.

- [ ] **Step 3: Create the minimum Expo shell**

Add or update Expo dependencies, Expo Router, Vitest, and TypeScript scripts.

Create the route skeleton:
- `app/_layout.tsx`
- `app/(tabs)/_layout.tsx`
- placeholder route files for all required screens

Rules:
- root stack owns auth, reading, pricing, legal, history detail
- tabs own home, reading entry, history entry, my page
- all route files return minimal valid Expo screens

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- tests/navigation/routes.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add package.json app app.json tsconfig.json babel.config.js tests/navigation/routes.test.ts
git commit -m "feat: bootstrap expo router app shell"
```

## Task 2: Establish The Shared Theme Tokens

**Files:**
- Create: `src/theme/tokens/colors.ts`
- Create: `src/theme/tokens/spacing.ts`
- Create: `src/theme/tokens/typography.ts`
- Create: `src/theme/tokens/radius.ts`
- Create: `src/theme/tokens/shadows.ts`
- Create: `src/theme/index.ts`
- Test: `tests/theme/tokens.test.ts`

- [ ] **Step 1: Write the failing theme token test**

Add a test that imports `colors`, `spacing`, `radius`, `shadows`, and `typography`, then asserts the expected properties exist and are non-empty.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- tests/theme/tokens.test.ts`

Expected: FAIL because the token modules do not exist.

- [ ] **Step 3: Add the design token modules**

Create the token files and export a single `src/theme/index.ts`.

The token layer must define:
- background colors
- surface colors
- accent colors
- spacing scale
- typography scale
- radius scale
- card and overlay shadow definitions

Use values derived from the current mobile web look, not generic Expo defaults.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- tests/theme/tokens.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/theme tests/theme/tokens.test.ts
git commit -m "feat: add design token foundation"
```

## Task 3: Build The UI Primitives

**Files:**
- Create: `src/components/primitives/screen.tsx`
- Create: `src/components/primitives/button.tsx`
- Create: `src/components/primitives/card.tsx`
- Create: `src/components/primitives/input.tsx`
- Create: `src/components/primitives/modal-shell.tsx`
- Create: `src/components/primitives/badge.tsx`
- Create: `src/components/primitives/heading.tsx`
- Create: `src/components/primitives/localized-text.tsx`
- Test: `tests/theme/primitives-smoke.test.tsx`

- [ ] **Step 1: Write the failing primitive smoke test**

Add a render smoke test that mounts `Screen`, `Card`, and `PrimaryButton` together.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- tests/theme/primitives-smoke.test.tsx`

Expected: FAIL because the primitives do not exist yet.

- [ ] **Step 3: Implement the primitive layer**

Build the primitives using the shared token layer.

Requirements:
- `Screen` provides shared background and screen padding
- `Card` matches the web panel feel
- button variants preserve existing CTA hierarchy
- `LocalizedText` becomes the default text primitive
- inputs match the web tone closely

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- tests/theme/primitives-smoke.test.tsx`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/primitives tests/theme/primitives-smoke.test.tsx
git commit -m "feat: add app ui primitives"
```

## Task 4: Add Localization Runtime And Import Existing Messages

**Files:**
- Create or copy: `src/i18n/messages/ko.json`
- Create or copy: `src/i18n/messages/en.json`
- Create or copy: `src/i18n/messages/vi.json`
- Create: `src/lib/i18n/index.ts`
- Create: `src/lib/i18n/provider.tsx`
- Create: `src/stores/app-settings-store.ts`
- Test: `tests/i18n/messages.test.ts`

- [ ] **Step 1: Write the failing localization test**

Add a test that imports `ko.json`, `en.json`, and `vi.json`, then asserts:
- all three files exist
- their top-level keys are aligned

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- tests/i18n/messages.test.ts`

Expected: FAIL because the message files are not in the app yet.

- [ ] **Step 3: Copy and wire the localization layer**

Copy the existing message JSON files from `meow-tarot/messages/` into `src/i18n/messages/`.

Add:
- locale store with `ko | en | vi`
- translation lookup helper
- provider wrapper
- locale persistence using async storage

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- tests/i18n/messages.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/i18n src/lib/i18n src/stores/app-settings-store.ts tests/i18n/messages.test.ts
git commit -m "feat: add app localization runtime"
```

## Task 5: Add Supabase Runtime And Session Storage

**Files:**
- Create: `src/lib/supabase.ts`
- Create: `src/lib/storage/secure-store.ts`
- Create: `src/stores/auth-store.ts`
- Create: `src/lib/deeplink.ts`
- Test: `tests/auth/session-storage.test.ts`

- [ ] **Step 1: Write the failing session persistence test**

Add a test for a serializing session storage wrapper that:
- writes a session object
- reads the same object back
- clears it correctly

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- tests/auth/session-storage.test.ts`

Expected: FAIL because the storage helper does not exist.

- [ ] **Step 3: Implement app auth runtime**

Add:
- secure store wrapper
- Supabase app client
- auth store with session restore, sign-in state, and sign-out actions
- deep link normalization helper for auth callbacks

Rules:
- no browser cookie assumptions
- session persistence must be app-native
- auth state should be readable from a single store

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- tests/auth/session-storage.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/supabase.ts src/lib/storage/secure-store.ts src/stores/auth-store.ts src/lib/deeplink.ts tests/auth/session-storage.test.ts
git commit -m "feat: add supabase auth runtime for expo"
```

## Task 6: Build The App API Client And Error Layer

**Files:**
- Create: `src/lib/env.ts`
- Create: `src/lib/api/client.ts`
- Create: `src/lib/api/errors.ts`
- Test: `tests/api/client.test.ts`

- [ ] **Step 1: Write the failing API client test**

Add a test that verifies:
- the client prefixes requests with the configured base URL
- GET requests use the expected method
- JSON responses are parsed successfully

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- tests/api/client.test.ts`

Expected: FAIL because the API client does not exist.

- [ ] **Step 3: Implement the app API client**

Add:
- env helper for API and Supabase configuration
- API client factory with `get`, `post`, and authenticated request support
- shared API error type and response parsing helpers

Rules:
- app endpoints are treated as app-specific backend entry points
- do not encode web page route assumptions into the client

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- tests/api/client.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/env.ts src/lib/api tests/api/client.test.ts
git commit -m "feat: add app api client"
```

## Task 7: Import Shared Data Assets

**Files:**
- Create or copy: `src/data/tarot-data.json`
- Create or copy: `src/data/tarot-data-full.json`
- Create: `src/constants/credit-packages.ts`
- Create: `src/constants/credit-costs.ts`
- Create: `src/types/reading.ts`
- Create: `src/types/history.ts`
- Create: `src/types/pricing.ts`
- Test: `tests/data/tarot-data.test.ts`

- [ ] **Step 1: Write the failing data import test**

Add a test that verifies:
- `tarot-data.json` loads
- `tarot-data-full.json` loads
- both contain non-empty arrays

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- tests/data/tarot-data.test.ts`

Expected: FAIL because the data files are not in the app.

- [ ] **Step 3: Copy data and define shared types**

Copy:
- tarot datasets from `meow-tarot/app/data/`
- credit package concepts from the current web code

Define app-side types for:
- reading
- history
- pricing
- auth-related user shapes when needed

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- tests/data/tarot-data.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/data src/constants src/types tests/data/tarot-data.test.ts
git commit -m "feat: import shared tarot and pricing data"
```

## Task 8: Recreate The Home Screen With Web-Faithful Design

**Files:**
- Create: `src/features/home/home-screen.tsx`
- Modify: `app/(tabs)/index.tsx`
- Test: `tests/home/home-screen.test.tsx`

- [ ] **Step 1: Write the failing home screen test**

Add a render test that asserts the home screen includes the main hero label and primary action text.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- tests/home/home-screen.test.tsx`

Expected: FAIL because the feature does not exist.

- [ ] **Step 3: Build the home screen**

Implement `HomeScreen` using only shared primitives and imported translation content.

Requirements:
- preserve hero hierarchy from mobile web
- preserve primary CTA placement
- preserve mystical background feeling
- keep language-sensitive layout stable

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- tests/home/home-screen.test.tsx`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/home app/(tabs)/index.tsx tests/home/home-screen.test.tsx
git commit -m "feat: migrate home screen"
```

## Task 9: Recreate The Auth Screens

**Files:**
- Create: `src/features/auth/login-screen.tsx`
- Create: `src/features/auth/signup-screen.tsx`
- Modify: `app/auth/login.tsx`
- Modify: `app/auth/signup.tsx`
- Test: `tests/auth/auth-screens.test.tsx`

- [ ] **Step 1: Write the failing auth screen test**

Add render tests for login and signup screens asserting auth labels and controls appear.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- tests/auth/auth-screens.test.tsx`

Expected: FAIL because the auth screens do not exist.

- [ ] **Step 3: Implement the auth screens**

Build login and signup screens with:
- matching layout structure from web
- shared input and button primitives
- locale-aware labels
- auth store integration
- route transitions that preserve return destinations

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- tests/auth/auth-screens.test.tsx`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/auth app/auth tests/auth/auth-screens.test.tsx
git commit -m "feat: migrate auth screens"
```

## Task 10: Recreate The Reading Flow

**Files:**
- Create: `src/features/reading/theme-screen.tsx`
- Create: `src/features/reading/select-screen.tsx`
- Create: `src/features/reading/chat-screen.tsx`
- Create: `src/features/reading/result-screen.tsx`
- Modify: `app/reading/theme.tsx`
- Modify: `app/reading/select.tsx`
- Modify: `app/reading/chat.tsx`
- Modify: `app/reading/result.tsx`
- Create: `src/stores/reading-store.ts`
- Test: `tests/reading/reading-store.test.ts`
- Test: `tests/reading/reading-flow-smoke.test.tsx`

- [ ] **Step 1: Write the failing reading store test**

Add a store test that verifies reading mode and selected card IDs can be updated and retrieved.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- tests/reading/reading-store.test.ts`

Expected: FAIL because the store does not exist.

- [ ] **Step 3: Implement the reading store and screens**

Build the reading store and route-backed screens for:
- theme choice
- spread and card selection
- chat conversation
- result rendering

Requirements:
- preserve existing reading flow order
- preserve card imagery and result information density
- route server-backed actions through the app API client

- [ ] **Step 4: Add a reading flow smoke test**

Add a render smoke test for theme and result screens using fixture data.

- [ ] **Step 5: Run the reading tests to verify they pass**

Run: `npm test -- tests/reading/reading-store.test.ts tests/reading/reading-flow-smoke.test.tsx`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/features/reading src/stores/reading-store.ts app/reading tests/reading
git commit -m "feat: migrate reading flow"
```

## Task 11: Recreate History, My Page, Encyclopedia, And Talisman

**Files:**
- Create: `src/features/history/history-screen.tsx`
- Create: `src/features/history/history-detail-screen.tsx`
- Create: `src/features/my/my-screen.tsx`
- Create: `src/features/encyclopedia/encyclopedia-screen.tsx`
- Create: `src/features/talisman/talisman-screen.tsx`
- Modify: `app/(tabs)/history/index.tsx`
- Modify: `app/history/[sessionId].tsx`
- Modify: `app/(tabs)/my/index.tsx`
- Modify: `app/encyclopedia/index.tsx`
- Modify: `app/talisman/index.tsx`
- Create: `src/stores/history-store.ts`
- Test: `tests/history/history-store.test.ts`

- [ ] **Step 1: Write the failing history store test**

Add a store test that verifies fetched history items are stored and can be selected by session ID.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- tests/history/history-store.test.ts`

Expected: FAIL because the store does not exist.

- [ ] **Step 3: Implement the secondary user flows**

Build:
- history list and detail
- my page
- encyclopedia
- talisman

Requirements:
- preserve mobile web content hierarchy
- preserve long-form readability and card panel styling
- wire data through app services and stores

- [ ] **Step 4: Run the history test to verify it passes**

Run: `npm test -- tests/history/history-store.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/history src/features/my src/features/encyclopedia src/features/talisman src/stores/history-store.ts app/(tabs)/history/index.tsx app/history/[sessionId].tsx app/(tabs)/my/index.tsx app/encyclopedia/index.tsx app/talisman/index.tsx tests/history/history-store.test.ts
git commit -m "feat: migrate secondary app screens"
```

## Task 12: Recreate Pricing UI And Add Product Mapping

**Files:**
- Create: `src/features/pricing/pricing-screen.tsx`
- Create: `src/services/purchases/product-mapper.ts`
- Modify: `app/pricing/index.tsx`
- Test: `tests/pricing/product-mapping.test.ts`

- [ ] **Step 1: Write the failing product mapping test**

Add a test that maps a store product into the app credit package shape and verifies `packageId` and `label`.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- tests/pricing/product-mapping.test.ts`

Expected: FAIL because the mapper does not exist.

- [ ] **Step 3: Implement pricing UI and product mapping**

Build:
- pricing screen that preserves current layout and CTA structure
- product mapper for Android IAP product data
- separation between visual pricing packages and purchase transport

Rule:
- do not add PayPal to the app

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- tests/pricing/product-mapping.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/pricing src/services/purchases app/pricing tests/pricing/product-mapping.test.ts
git commit -m "feat: add app pricing and product mapping"
```

## Task 13: Add Android IAP Runtime And Release Configuration

**Files:**
- Create: `src/services/purchases/android-iap.ts`
- Create: `eas.json`
- Modify: `app.json`
- Create: `docs/release/android-internal-test-checklist.md`
- Test: `tests/pricing/android-iap-runtime.test.ts`

- [ ] **Step 1: Write the failing Android IAP runtime test**

Add a test that normalizes purchase results into a backend verification payload shape.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- tests/pricing/android-iap-runtime.test.ts`

Expected: FAIL because the Android IAP runtime helper does not exist.

- [ ] **Step 3: Implement Android release support**

Add:
- Android purchase normalization helper
- purchase verification integration point
- `eas.json` for development and production builds
- Android package metadata in `app.json`
- internal test readiness checklist document

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- tests/pricing/android-iap-runtime.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/services/purchases eas.json app.json docs/release/android-internal-test-checklist.md tests/pricing/android-iap-runtime.test.ts
git commit -m "feat: prepare android app commerce and release config"
```

## Task 14: Full Verification Pass

**Files:**
- Modify as needed: any touched files from previous tasks

- [ ] **Step 1: Run the full test suite**

Run: `npm test`

Expected: PASS with all newly added tests green.

- [ ] **Step 2: Run lint**

Run: `npm run lint`

Expected: PASS with no lint errors.

- [ ] **Step 3: Run Expo route and type validation**

Run: `npx expo export --platform web --clear`

Expected: PASS, proving the route tree and config are coherent enough for Expo export.

- [ ] **Step 4: Run the Android-oriented development verification**

Run: `npx expo start --clear`

Expected: Starts successfully and loads the project for Expo development.

- [ ] **Step 5: Commit final cleanup**

```bash
git add .
git commit -m "chore: verify expo migration foundation"
```

## Spec Coverage Check

This plan covers:
- standalone Expo app structure
- web-faithful design token and primitive layer
- `ko/en/vi` localization import and runtime
- Supabase auth runtime for app usage
- app API client boundary
- reading, history, pricing, my page, talisman, encyclopedia migration
- Android-first IAP and EAS release preparation

This plan intentionally does not implement:
- push notifications
- admin UI
- web PayPal in the app
- Capacitor compatibility

## Assumptions

- `meow-tarot-app` is the only codebase being actively implemented for the app
- existing translation JSON and tarot data can be copied into the Expo app
- the app can use app-specific backend endpoints without breaking the current web product
- Android is the first release target and iOS is follow-up
- visual fidelity is evaluated against the current mobile web experience, not against generic native conventions
