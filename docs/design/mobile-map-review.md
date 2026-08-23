# Mobile Map Experience Review

## 검토 범위와 방법

이 검토는 실제 여행 중 한 손으로 Travel Dashboard를 확인하는 상황을 기준으로 수행했다. 확인 대상 viewport는 390 x 844, 393 x 852, 430 x 932이다.

현재 로컬 Chromium 환경에서는 Google Maps API가 HTTP referrer 제한 오류를 반환하므로, 실제 basemap/route의 픽셀 단위 시각 확인은 완료할 수 없었다. 아래 평가는 현재 layout 값, adapter 테스트, map interaction 정책, 실제 Trip 데이터의 route 생성 가능 여부를 기반으로 한다. Google Cloud 설정이 완료되면 같은 항목을 실제 기기에서 다시 확인해야 한다.

## 1. Map 영역

### 현재 상태

Map container는 `clamp(18rem, 33svh, 20rem)`이다.

| Viewport | 계산상 Map 높이 | 평가 |
| --- | --- | --- |
| 390 x 844 | 288px | 경로의 출발·도착과 NOW를 함께 보기에 필요한 최소 높이 |
| 393 x 852 | 288px | 작은 화면에서 Timeline 시작을 지나치게 늦추지 않음 |
| 430 x 932 | 약 308px | 더 긴 route를 확인할 여유가 생김 |

이는 기존 Map Layer Design의 288px / 약 304px 목표와 거의 일치한다. Map을 45~50%로 확대하면 route 확인에는 유리하지만, 최초 화면에서 Timeline의 다음 일정 접근성이 나빠질 수 있다. 현재 단계에서는 높이 변경을 권장하지 않는다.

### Route와 marker

- Polyline이 있으면 route geometry bounds를 우선해 `fitBounds`를 수행한다.
- route가 없으면 선택 Day marker coordinate bounds로 fallback한다.
- 단일 marker fallback에는 최소 bounds span을 적용해 과도한 확대를 방지한다.
- marker는 polyline보다 높은 provider z-index를 사용한다.

### 발견된 문제: Day별 route coverage

현재 실제 Trip 데이터에서 Routes API request를 만들 수 있는 구간은 다음과 같다.

| Day | 상태 | 이유 |
| --- | --- | --- |
| Day 1 | 일부 가능 | 주부국제공항 → 나고야역만 양쪽 coordinate와 `train` mode를 가짐 |
| Day 2 | 가능 | 히라유 온천 ↔ 가미코치 버스터미널 양방향이 모두 coordinate와 `bus` mode를 가짐 |
| Day 3 | 불가 | 다카야마역 coordinate가 없음 |
| Day 4 | 불가 | 다카야마역 coordinate가 없음 |
| Day 5 | 불가 | 나고야역·주부공항 coordinate는 있으나 transport mode가 미확정 |

따라서 Day 3~5에서 사용자는 marker fallback 또는 기존 지도 위치를 보게 된다. 이는 코드 오류가 아니라 추측 좌표·교통수단을 만들지 않는 데이터 원칙의 결과다.

## 2. Glass UI

### NOW Capsule

- Map 하단 왼쪽에만 배치되고 최대 너비는 280px이다.
- Timeline 상세를 반복하지 않고 선택 Day의 첫 transport를 우선 표시한다.
- map의 중앙 route/marker 영역을 비워 둔다.

390px 폭에서 NOW가 최대 너비에 가까운 긴 제목을 표시하면 오른쪽 중앙 Zoom Control과 간격이 좁아질 수 있다. 두 control은 기본 위치상 겹치지 않지만, 실제 긴 한국어 제목의 line wrapping은 기기에서 재확인이 필요하다.

### Zoom Control

- 오른쪽 중앙에 44px 확대/축소 touch target 두 개를 둔다.
- translucent surface, blur, saturation, border highlight, inset highlight, shadow depth를 공통 semantic token으로 적용한다.
- 현재 위치·GPS·권한 요청은 포함하지 않는다.

### Bottom Navigation

- 화면 전역 fixed layer이며 Timeline clearance가 navigation 높이·safe-area·offset을 합산한다.
- Map이 화면 상단에 있는 초기 상태에서는 navigation과 직접 겹치지 않는다.
- Timeline을 스크롤하는 동안에도 Day 선택은 thumb reach 영역에 남는다.

## 3. Interaction

| 동작 | 현재 정책 | 평가 |
| --- | --- | --- |
| Day 변경 | Timeline, NOW, marker, route target, viewport를 하나의 `selectedDayId`에서 갱신 | 일관됨 |
| Timeline scroll | normal document flow가 우선 | Map이 scroll을 가로채지 않음 |
| Map pan / zoom | `cooperative` gesture 및 custom zoom control | 지도 확인 의도가 분명한 경우 사용 가능 |
| 자동 fitBounds | 선택 Day 또는 route/marker bounds 변화에만 실행 | Timeline scroll에는 재실행되지 않음 |
| 수동 지도 조작 뒤 late route 응답 | 같은 Day에서 자동 fitBounds를 막음 | 사용자의 pan/zoom을 존중 |

## 4. 3초 Travel UX 평가

초기 화면에서 사용자는 다음 순서로 정보를 읽을 수 있다.

1. NOW Capsule에서 선택 Day의 현재/다음 이동을 확인한다.
2. 바로 아래 Map에서 marker와 가능한 경우 route를 확인한다.
3. Map 아래 Timeline heading과 첫 일정으로 하루의 문맥을 확인한다.
4. 하단 Glass Day Navigation으로 날짜를 빠르게 바꾼다.

Day 1과 Day 2는 route가 준비되면 이 흐름이 성립한다. Day 3~5는 route data가 없으므로 "경로"까지 3초 안에 이해한다는 목표를 충족하지 못한다. Timeline과 NOW의 이해에는 문제가 없다.

## Human Approval이 필요한 제안

| 우선순위 | 결정 | 이유 | 권장안 |
| --- | --- | --- |
| 높음 | 검증된 다카야마역 coordinate 추가 | Day 3·4 route 및 marker coverage를 복구 | 원본/신뢰 가능한 링크로 확인 후 Trip data에만 추가 |
| 높음 | Day 5 교통수단 확인 | mode가 없어서 route request를 만들 수 없음 | 원본 계획표 확인 후 `train`/`bus` 등 실제 값만 추가 |
| 높음 | Google Maps/Routes API key의 local 및 배포 referrer/API 제한 설정 | 실제 Map, polyline, mobile QA가 현재 차단됨 | 개발 URL과 배포 URL을 명시적으로 허용하고 Routes API Essentials 제한을 확인 |
| 낮음 | 390px에서 NOW와 Zoom Control 간격 조정 여부 | 긴 NOW 제목에서 시각적 여유가 작을 수 있음 | 실제 기기 screenshot 후 작은 vertical offset 조정만 검토 |
| 낮음 | Map 높이 확대 여부 | route 가독성과 Timeline 즉시성 사이의 trade-off | 실제 route가 보이는 기기 QA 이후 결정; 현재 유지 |

## 변경하지 않은 범위

- Domain Model 및 실제 여행 데이터
- Routes API adapter와 polyline 생성 구조
- NOW view model
- Day Navigation 구조
- 위치 권한, GPS, 현재 위치 marker, follow mode
- Backend, Database, Authentication
