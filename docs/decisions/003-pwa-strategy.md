# ADR-003: PWA 적용 전략 검토

## Status

Accepted — PWA Implementation Phase 1

## Context

Travel Dashboard는 실제 여행 중 빠르게 일정, 지도, 예약 정보, 정적 문서를 확인하는 모바일 우선 웹앱이다. 네트워크가 불안정한 환경에서도 최소한의 여행 정보를 열 수 있는 경험은 유용할 수 있다.

다만 PWA는 install prompt만 추가하는 기능이 아니다. manifest, service worker, cache 갱신, offline 상태와 사용자가 기대하는 동작을 함께 결정해야 한다.

Phase 1에서는 Web App Manifest와 직접 작성한 Service Worker를 적용한다. 새 dependency는 추가하지 않는다. cache 범위는 app shell 및 React build asset으로 제한하며, Trip data는 해당 build asset에 포함되어 함께 재열람할 수 있다.

## 1. 현재 구조 분석

### React + Vite

- React와 TypeScript 기반 Vite SPA다.
- production build는 정적 파일로 생성된다.
- PWA plugin 없이 `public/manifest.webmanifest`와 `public/service-worker.js`를 사용한다.
- `src/main.tsx`가 브라우저 load 후 service worker를 등록한다.

### Backend 없음

- Backend, Database, Authentication, Cloud Storage가 없다.
- Todo 완료 상태는 local presentation state이며 사용자 동기화를 제공하지 않는다.
- PWA를 도입해도 계정 간 동기화나 원격 데이터 갱신은 자동으로 생기지 않는다.

### Static Asset 기반 여행 정보

- Trip Domain data와 UI bundle은 배포물에 포함되는 정적 리소스다.
- Attachment는 개발자가 project asset 또는 external link로 registry에 연결하는 구조다.
- 실제 민감한 티켓, QR 코드, 예약 확인서 등을 public asset에 넣기 전에는 기존 보안 Human Approval Gate를 적용한다.

### Google Maps API 의존

- 지도 basemap과 marker 렌더링은 Google Maps JavaScript API에 의존한다.
- route polyline은 runtime Google Routes API 결과가 있을 때만 표시한다.
- Google Maps/Routes 응답을 장기적으로 service worker cache나 정적 asset으로 저장하는 것은 별도 정책·약관 검토 없이 도입하지 않는다.

## 2. PWA 적용 후보

### A. Web App Manifest

manifest는 앱 이름, 아이콘, 테마 색상, display mode, 시작 URL을 제공해 모바일 브라우저의 설치 경험을 지원한다.

| 항목 | 기대 효과 | 제약 |
| --- | --- | --- |
| 앱 아이콘 | 홈 화면에서 여행 Dashboard를 빠르게 열 수 있다. | 실제 설치 가능 여부는 브라우저와 배포 HTTPS 조건에 따른다. |
| standalone display | 브라우저 chrome을 줄여 앱 같은 진입 경험을 제공한다. | native 앱 기능을 의미하지 않는다. |
| 시작 URL | 설치 후 같은 Trip Dashboard로 진입할 수 있다. | 배포 경로 변경 시 검증이 필요하다. |

manifest만으로 offline 지원은 생기지 않는다.

### B. Service Worker

service worker는 앱 shell, 정적 JS/CSS, 폰트, 승인된 정적 문서 등을 cache하여 이전에 성공적으로 연 앱을 네트워크 없이 다시 열 수 있게 할 수 있다.

| 전략 | 장점 | 위험 및 고려사항 |
| --- | --- | --- |
| app shell precache | 일정과 기본 UI를 빠르게 재진입할 수 있다. | 새 배포물 갱신/오래된 일정 cache 무효화 정책이 필요하다. |
| runtime static asset cache | 실제로 추가된 정적 문서를 재열람할 수 있다. | 민감한 public asset은 기기에 cache될 수 있으므로 Human Approval이 필요하다. |
| network-first data | 최신 배포물을 우선한다. | offline에서는 새로 설치하지 않은 리소스를 열 수 없다. |
| cache-first data | 불안정한 네트워크에서 빠르다. | 계획 변경 후 오래된 일정이 보일 수 있다. |

Phase 1은 app shell을 install 시 precache하고, 같은 origin의 `/assets/` React build asset은 첫 성공 응답 후 cache한다. hashed build asset의 목록을 source에 고정하지 않아 새 build에도 대응한다.

### C. Offline Fallback

offline fallback은 “앱 전체가 offline에서 동작한다”는 약속이 아니라, 어떤 화면과 데이터를 유지할지 명시하는 정책이어야 한다.

Phase 1의 최소 fallback은 다음과 같다.

- 이전에 성공적으로 연 app shell과 Trip data는 열 수 있다.
- static project asset attachment는 cache하지 않는다.
- external link attachment는 네트워크가 필요하며, offline에서는 열리지 않을 수 있다.
- Google basemap, Google Maps API, runtime Routes API는 online 상태를 필요로 한다.
- 지도 또는 route를 못 불러와도 Timeline, NOW, 예약 정보, Todo는 계속 읽을 수 있다.

### D. Install Experience

설치 경험은 브라우저의 install 조건과 사용자의 선택에 따른다. 앱은 강제 install prompt, deceptive banner, 또는 설치하지 않으면 사용할 수 없는 흐름을 만들지 않는다.

여행 전 안내에서 “여행 전에 한 번 열어 최신 일정과 문서를 cache하세요”라는 선택적 안내는 검토할 수 있다. 이 안내를 실제로 도입하려면 offline 범위와 cache 갱신 정책이 먼저 확정되어야 한다.

## 3. 여행 앱 관점 고려

### 네트워크 불안정

여행 중 지하철, 산간 지역, 해외 로밍 환경에서는 네트워크가 느리거나 끊길 수 있다. PWA는 이미 방문한 Timeline과 정적 여행 정보를 빠르게 재열람하는 데 효과가 있을 수 있다.

반대로 처음 방문한 사용자가 offline인 상태에서는 bundle과 data를 내려받을 수 없다. PWA 도입 후에도 여행 전 온라인 상태에서 앱을 최소 한 번 열어야 한다는 전제를 명확히 해야 한다.

### 지도 API의 offline 한계

Google basemap tile, Maps JavaScript API 로딩, runtime Routes API 결과는 이 프로젝트가 단독으로 offline 보장할 수 있는 대상이 아니다. service worker가 Google 지도 또는 Routes 결과를 영구 보관하는 방식은 채택하지 않는다.

offline 상태에서 지도 영역은 정상적인 앱 정보가 없어지는 것이 아니라, 지도/route를 사용할 수 없다는 상태가 될 수 있다. Timeline과 선택 Day 정보가 여행 중 핵심 fallback이다.

### Static Document Cache

승인된 정적 project asset은 service worker cache 후보가 될 수 있다. 그러나 cache는 사용자 기기에 남을 수 있으므로 다음을 고려한다.

- 민감하지 않은 문서만 cache할지
- 민감 문서를 public asset으로 추가할지
- 여행 종료 후 cache를 삭제할 수 있어야 하는지
- attachment 변경 시 오래된 파일을 어떻게 갱신할지

민감한 예약 문서나 QR 코드를 public asset 및 offline cache에 포함하는 결정은 Security and Privacy Human Approval Gate 대상이다.

## 4. Feasibility 결론

현재 구조는 정적 Vite 앱이므로 manifest와 service worker를 통한 **기본 PWA 적용은 기술적으로 가능**하다. Backend나 Database는 필요하지 않다.

다만 이 앱의 지도 중심 경험 전체를 offline으로 만들 수는 없다. 현실적인 PWA 가치는 다음에 있다.

1. 홈 화면 설치와 빠른 재진입
2. 이미 열어 둔 Timeline, NOW, 예약 정보의 재열람
3. 승인된 정적 문서의 선택적 offline 열람

Google Map basemap, Google Maps API, runtime Routes API는 online enhancement로 유지한다. service worker는 cross-origin Google 요청을 처리하거나 cache하지 않는다. offline에서는 지도 경로나 ETA를 추측하거나 대체 렌더링하지 않는다.

## 5. Phase 1 구현 범위

포함:

- app name, short name, theme color, standalone display를 포함한 manifest
- 기존 SVG favicon을 사용하는 manifest icon 선언과 향후 전용 icon 추가를 위한 `public/icons/pwa/` 구조
- app shell precache
- 같은 origin의 React build asset runtime cache
- offline에서 cache된 app shell과 Trip data 재열람

제외:

- Google Maps API, Routes API, runtime API response cache
- `/trips/` Attachment cache
- Push notification
- Background sync
- Backend, Database, Authentication

## 6. Human Decision

| 결정 | 선택지 | 검토 기준 |
| --- | --- | --- |
| PWA 적용 여부 | 적용 / 웹앱 유지 | 설치 편의성과 cache 운영 책임의 균형 |
| offline 지원 범위 | app shell만 / Trip data 포함 / 승인된 static attachment 포함 | 민감 정보, cache 용량, 여행 중 필요성 |
| service worker cache 정책 | precache 중심 / network-first / cache-first | 일정 갱신의 신뢰성과 offline 재열람의 우선순위 |
| static attachment cache | 미지원 / 민감하지 않은 파일만 / 별도 승인 후 확대 | 개인정보·예약 정보의 기기 저장 위험 |
| 배포 방식 | HTTPS static hosting / 기존 웹 배포 유지 | PWA 설치 조건, environment variable 관리, public URL 승인 |
| install 안내 | 안내 없음 / 여행 전 선택적 안내 | 강제성 없이 사용자가 offline 전제를 이해하는지 |

## Recommendation

Phase 1은 manifest와 app shell/Trip data의 제한적인 offline fallback을 구현한다. Google Maps/Routes와 Attachment caching은 포함하지 않는다.

향후 cache 정책 확대, PWA dependency 추가, static attachment cache, production hosting 변경은 모두 별도 Human Approval 후에만 진행한다.

## 범위 밖

이 ADR은 다음을 구현하지 않는다.

- PWA plugin 또는 dependency 추가
- Google Maps/Routes API cache
- offline 지도, offline route, fake ETA
- static attachment 또는 민감 문서 추가
- Backend, Database, Authentication, 배포 또는 production 환경 변경
