# GitHub Pages 배포

## 배포 대상

현재 remote repository는 `kwanghyukAn/travel`이다. GitHub Pages project site의 배포 URL은 다음 형태다.

```text
https://kwanghyukan.github.io/travel/
```

Vite의 `base`는 `/travel/`로 설정되어 있다. 따라서 JavaScript, CSS, manifest, service worker, Vite public asset, 정적 Attachment URL은 모두 이 project sub-path를 기준으로 생성된다.

## GitHub Settings 설정

1. GitHub repository의 **Settings → Pages**로 이동한다.
2. **Build and deployment**의 **Source**를 **GitHub Actions**로 선택한다.
3. 기본 branch `main`에 push하거나 **Actions** 탭에서 `Deploy Travel Dashboard to GitHub Pages` workflow를 수동 실행한다.
4. 첫 배포 후 Pages URL과 `github-pages` environment 상태를 확인한다.

workflow는 `main` push와 `workflow_dispatch`에서 실행되며, 다음을 순서대로 수행한다.

```text
npm ci
→ npm run lint
→ npm run typecheck
→ npm run test
→ npm run build
→ dist/ artifact 업로드
→ GitHub Pages 배포
```

## GitHub Secret

**Settings → Secrets and variables → Actions**에서 다음 repository secret을 추가한다.

```text
VITE_GOOGLE_MAPS_API_KEY
```

workflow는 build 단계에서만 이 값을 `VITE_GOOGLE_MAPS_API_KEY` 환경 변수로 제공한다. API key를 source, workflow YAML, `.env.local`에 직접 기록하지 않는다. `.env.example`은 빈 값의 형식을 유지한다.

secret이 없으면 build는 가능하지만, 배포된 앱의 지도는 기존 API key 미설정 안내 상태로 표시된다.

## Google Cloud HTTP referrer 제한

Google Cloud Console에서 해당 Maps API key의 **Application restrictions → Websites**에 다음 referrer를 추가한다.

```text
https://kwanghyukan.github.io/travel/*
```

필요하면 로컬 개발 origin은 별도로 유지한다. production Pages URL과 실제 repository 이름이 바뀌면 Vite `base`, manifest의 `start_url`/`scope`, API key referrer를 함께 변경하고 Human Approval을 받는다.

## PWA 경로와 Offline 범위

| 항목 | GitHub Pages project path 처리 |
| --- | --- |
| manifest icon | `/travel/icons/pwa/travel-dashboard-192.png`, `/travel/icons/pwa/travel-dashboard-512.png` |
| service worker | `/travel/service-worker.js`를 `/travel/` scope로 등록 |
| app shell precache | service worker의 실제 registration scope에서 계산 |
| React asset | `/travel/assets/…`만 runtime cache |
| Trip data | React bundle에 포함되어 app shell과 함께 cache |
| Attachment | `/travel/trips/…` 경로로 접근하지만 service worker cache 대상은 아님 |
| Google Maps/Routes | cross-origin runtime request이며 service worker cache 대상이 아님 |

offline 상태에서는 이전에 성공적으로 연 Timeline, NOW, Todo를 확인할 수 있다. Google basemap, Routes API, ETA는 보장하지 않으며 대체 지도·가짜 route·가짜 ETA를 표시하지 않는다.

## 배포 후 확인

1. Actions workflow의 build와 deploy job이 모두 성공했는지 확인한다.
2. Pages URL을 열어 Day 전환, Timeline, NOW, 지도 안내/지도 렌더링을 확인한다.
3. browser DevTools의 **Application**에서 manifest와 service worker scope가 모두 `/travel/`인지 확인한다.
4. 한번 online으로 연 뒤, DevTools offline 모드에서 Timeline과 Todo가 다시 열리는지 확인한다.
5. Google Map과 route가 offline에서 보장되지 않는지, Timeline이 계속 읽히는지 확인한다.

## PWA 설치 확인

1. HTTPS Pages URL을 Chromium 또는 지원되는 모바일 브라우저에서 연다.
2. 브라우저의 **Install app** 또는 **홈 화면에 추가** 메뉴를 사용한다.
3. 설치된 앱을 열어 standalone display와 시작 URL이 `/travel/` 범위인지 확인한다.
4. 설치 전후 모두 Day Navigation, Timeline scroll, Bottom Glass Navigation의 mobile layout을 확인한다.

## 정적 Attachment

향후 정적 파일은 `public/trips/nagoya-2026/documents/` 아래에 추가한다. Vite build 후에는 `/travel/trips/nagoya-2026/documents/...`로 접근한다.

실제 민감한 항공권, QR 코드, 예약 확인서, 예약 번호 또는 개인정보 포함 파일을 public asset에 추가하기 전에는 Human Approval이 필요하다.
