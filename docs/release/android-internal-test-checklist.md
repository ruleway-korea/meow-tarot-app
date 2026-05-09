# Android Internal Test Checklist

## Build Setup

- Confirm `app.json` Android package is `com.meowtarot.app`.
- Confirm `eas.json` contains `development`, `preview`, and `production` profiles.
- Confirm `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, and `EXPO_PUBLIC_API_BASE_URL` are configured for the build.

## Product Setup

- Create Android in-app products matching `CREDIT_PACKAGES` ids.
- Verify package ids:
  - `1usd`
  - `2usd`
  - `3usd`
  - `5usd`
  - `10usd`
  - `20usd`
  - `30usd`
  - `50usd`
  - `100usd`
- Verify backend purchase verification accepts the normalized Android payload.

## QA Pass

- Launch the preview build and confirm app boot succeeds.
- Open Home, Reading, Encyclopedia, Pricing, History, My, and Talisman flows.
- Confirm `ko`, `en`, and `vi` all render without broken layout.
- Confirm 1-card, 3-card, and yearly reading flows render bundled card assets.
- Confirm pricing cards match expected credit amounts and labels.
- Confirm login and signup screens handle unauthenticated users safely.

## Release Gate

- Run `npm test`.
- Run `npx expo export --platform web --clear`.
- Build with `eas build --platform android --profile preview`.
- Install the build on an internal test device.
- Record any failed checks before store submission.
