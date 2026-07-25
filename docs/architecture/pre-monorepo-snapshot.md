# Pre-monorepo snapshot (backup)

`meow-tarot-app` 작업 스냅샷입니다. production `main`/`dev` 강제 배포 없이
GitHub `backup/pre-monorepo-*`에만 올려 두고, 이후 monorepo `apps/mobile`로 수용합니다.

## 현재 위치

- Expo Router 앱
- API: `EXPO_PUBLIC_API_BASE_URL` → `meow-tarot` 웹 API
- 방향 계약: `src/lib/reading/card-orientation.ts` (`upright` | `reversed`)

## 이후 monorepo 수용

```text
apps/mobile     ← 이 저장소 트리
packages/core   ← orientation / API types (웹과 공유 추출)
```

백업 태그 checkout으로 동일 스냅샷 복원 가능.
