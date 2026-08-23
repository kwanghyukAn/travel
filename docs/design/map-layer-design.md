# Map Layer Design

## 목적

이 문서는 현재의 abstract route placeholder를 실제 Google Maps로 교체할 때의 UI layer 구조를 정의한다. 구현은 `docs/decisions/003-google-maps-stack.md`에서 승인된 Google Maps JavaScript API, Routes API Essentials, `@vis.gl/react-google-maps`를 전제로 하되, 이 문서 자체는 provider 구현이나 dependency 변경을 포함하지 않는다.

지도는 Timeline을 대체하는 화면이 아니라, 선택한 여행 Day의 장소·이동·다음 행동을 공간적으로 보완하는 Map Centric layer다.

## Map 영역

### 모바일 크기

Map container는 화면 상단의 edge-to-edge visual 영역으로 둔다. 초기 목표 높이는 다음과 같다.

| Viewport | 목표 Map 높이 | 의도 |
| --- | --- | --- |
| 390 x 844 | 약 288px | NOW와 경로 관계를 보이되 Timeline 시작을 과도하게 늦추지 않는다. |
| 393 x 852 | 약 288px | 작은 모바일에서 일관된 정보 밀도를 유지한다. |
| 430 x 932 | 약 304px | 여유 높이는 늘리되 화면 절반을 넘지 않는다. |

구현 시에는 `18rem`을 최소값으로 하고, viewport 높이에 따라 완만하게 증가하며 `20rem`을 넘지 않는 semantic map-height token을 사용한다. 지도 높이는 Day별 itinerary 수나 마지막 Timeline item에 따라 변경하지 않는다.

### Timeline과의 관계

- Map은 Timeline보다 먼저 렌더링되며, Timeline은 Map 바로 아래에서 정상 document flow로 시작한다.
- Timeline은 일반 surface와 typography를 사용하며 Map overlay의 일부가 아니다.
- Bottom Glass Navigation은 viewport에 fixed이므로, scrollable content는 navigation 높이·하단 offset·safe-area·clearance를 합산한 bottom padding을 유지한다.
- 지도에 pan/zoom을 수행해도 Timeline scroll 위치는 변경하지 않는다. Day 변경만 두 영역의 공통 상태를 갱신한다.

### NOW overlay 위치

- NOW panel은 Map container 내부의 하단, 좌우 inset을 둔 floating overlay에 위치한다.
- NOW panel은 Marker와 Route를 가리지 않도록 Map 하단 1/3에만 놓고, floating control과 겹치지 않는다.
- 좁은 화면에서도 NOW의 제목·시간·CTA가 우선이며, Map은 panel 뒤에서도 context를 제공한다.
- NOW panel은 지도 자체의 일부가 아닌 DOM overlay이므로 지도 provider가 바뀌어도 위치와 접근성 구조를 유지한다.

## Layer 구조

Map은 provider가 그리는 내부 layer와 React DOM overlay layer를 분리한다.

```text
Bottom Glass Navigation                z: --z-navigation (20)
└─ 화면 전역 fixed layer

Map DOM overlays                       z: --z-map-overlay (10)
├─ NOW Glass
└─ Floating Controls

Google Maps provider canvas            z: 0
├─ Route Polyline                       provider route z-index: 1
├─ Marker: normal                       provider marker z-index: 2
├─ Marker: selected                     provider marker z-index: 3
└─ Marker: current                      provider marker z-index: 4

Timeline / 일반 document flow           z: auto
```

| Layer | 책임 | z-index 정책 |
| --- | --- | --- |
| Map | basemap, camera, provider event | React container 기준 `0` |
| Route Polyline | Day별 이동 경로의 시각화 | provider 내부에서 marker보다 낮게 (`1`) |
| Marker | 실제 `Place.coordinate`를 가진 장소 표시 | normal `2`, selected `3`, current `4` |
| NOW Glass | 현재/다음 itinerary item과 CTA | `--z-map-overlay` 내부의 상위 overlay |
| Floating Controls | recenter, map mode 등 향후 compact control | NOW보다 낮거나 별도 위치, `--z-map-overlay` 내부 |
| Bottom Glass Navigation | Day 1~5 선택 | 화면 전역 최상위 `--z-navigation`; map과 Timeline 모두 위에 표시 |

DOM overlay와 provider marker의 z-index를 같은 값으로 비교하지 않는다. 두 종류는 서로 다른 stacking context이므로, Map container의 DOM overlay는 provider canvas 전체 위에 위치해야 한다.

## Day 선택 동작

Bottom Glass Navigation에서 Day 1~5를 선택하면 하나의 `selectedDayId`를 기준으로 다음을 함께 갱신한다.

1. Timeline은 해당 `TripDay.items`를 시간순으로 표시한다.
2. NOW panel은 해당 Day의 대표 또는 첫 itinerary item을 표시한다.
3. Map marker는 선택 Day가 참조하는 `Place`만 selected state로 승격한다.
4. Route layer는 선택 Day의 route를 강조하고, 나머지 Day route는 dim 처리한다.
5. 선택 Day에 coordinate가 있는 장소가 하나 이상이면 camera/viewport 정책을 적용한다.

Day 선택은 Map을 다시 생성하거나 Timeline의 DOM key를 불필요하게 교체하지 않는다. Map의 provider instance는 유지하고 marker, route, camera만 갱신한다.

선택 Day에 coordinate가 전혀 없으면 추측 좌표를 만들지 않는다. 이 경우 Timeline과 NOW는 정상적으로 바뀌며, Map은 기존 안전한 viewport를 유지하고 경로/marker가 없음을 표현한다.

## Route 표현

### 선택 Day

- 선택 Day의 polyline은 높은 대비, 충분한 stroke width, 불투명도 우선으로 표현한다.
- polyline은 Route API가 반환한 경로를 사용할 수 있으며, API 결과가 없을 때는 지도 위에 임의의 도로·지형·경로를 그리지 않는다.
- 이동 순서는 `TripDay.items`의 순서와 `Transport.fromPlaceId`/`toPlaceId` 참조를 따른다.

### 비선택 Day

- 비선택 Day route는 선택 Day보다 낮은 opacity와 얇은 stroke로 dim 처리한다.
- 선택 Day의 경로와 혼동될 정도로 많은 색을 사용하지 않는다.
- coordinate가 부족한 Day는 route를 생략한다. fallback line을 임의로 만들지 않는다.

## Marker

Marker는 coordinate가 있는 `Place`에만 생성한다. `googleMapsUrl`만 있고 coordinate가 없는 장소는 Domain Model에 유지하되 Map marker를 만들지 않는다.

| 상태 | 의미 | 시각 원칙 |
| --- | --- | --- |
| `normal` | 비선택 Day 또는 선택 Day의 일반 장소 | 작은 고대비 marker, 지도 정보보다 과도하게 강하지 않게 표현 |
| `selected` | 선택 Day에서 사용자가 확인 중인 장소 | normal보다 높은 z-index와 명확한 outline/scale |
| `current` | NOW가 가리키는 현재 또는 다음 itinerary 장소 | selected보다 높은 우선순위. 물리적인 사용자 현재 위치를 의미하지 않음 |

`current` marker는 GPS 위치 marker가 아니다. 실제 사용자 위치 표시는 별도의 개인정보·권한 결정을 거쳐야 한다.

## Gesture 정책

지도와 Timeline의 주 gesture 영역을 명확히 분리한다.

| 입력 | 정책 |
| --- | --- |
| Timeline 영역의 세로 swipe | 페이지/Timeline scroll이 항상 우선 |
| Map 영역의 한 손가락 drag | map pan 후보. 모바일 scroll과 충돌하는 경우 cooperative gesture 방식을 우선 검토 |
| Map 영역의 pinch | map zoom 허용 |
| Bottom Glass Navigation tap | Day 변경만 수행하며 map gesture를 전달하지 않음 |
| NOW CTA / Floating Control tap | 해당 control action만 수행하며 map pan을 시작하지 않음 |

Google Maps의 `gestureHandling` 구현 값은 provider 구현 단계에서 결정한다. 기본 방향은 사용자가 Timeline을 세로로 읽는 중 지도가 scroll을 가로채지 않도록 하는 것이다. 지도는 Scroll 성능 저하를 만들지 않으며, floating UI는 최소 44px touch target을 유지한다.

## Google Maps API와 분리

Domain Model은 지도 provider 타입을 알지 않는다.

- 입력은 `Trip`, `TripDay`, `ItineraryItem`, `Place`이며 지도에는 `Place.coordinate`만 전달한다.
- `Place.googleMapsUrl`은 외부 길찾기 링크용이며 provider marker나 camera state의 source가 아니다.
- `google.maps.LatLng`, map instance, polyline object, marker object, Routes API response는 UI/domain data에 저장하지 않는다.
- provider adapter는 선택 Day에서 coordinate가 있는 장소와 transport 구간을 추출해 `MapMarkerModel`, `MapRouteModel`, `MapViewportModel` 같은 presentation model로 변환한다.
- Routes API로 받은 polyline과 duration은 map feature의 일시적 결과다. 원본 여행 계획의 Domain Model을 덮어쓰지 않는다.

이 분리는 Google Maps 렌더러의 교체, API 실패 fallback, coordinate가 없는 계획 데이터의 정상 표시를 가능하게 한다.

## Human Decision

다음은 Google Maps 구현 전에 사람의 결정이 필요하다.

| 결정 | 선택지 | 권장 초안 |
| --- | --- | --- |
| Day 변경 시 자동 `fitBounds` | 항상 적용 / 첫 진입에만 적용 / 적용하지 않음 | 사용자가 Bottom Day Navigation으로 명시적으로 Day를 바꾼 경우에만 적용. 사용자가 직접 pan/zoom한 뒤에는 강제 reset하지 않음. |
| 지도 기본 zoom | 고정 zoom / coordinate 기반 `fitBounds` | coordinate가 여러 개인 Day는 `fitBounds`, 하나뿐인 Day는 보수적 고정 zoom. 정확한 수치는 실제 지도 QA 후 결정. |
| 현재 위치 표시 | 표시 / 표시하지 않음 | MVP에서는 표시하지 않음. 위치 권한, 개인정보, 정확도 정책은 별도 승인 필요. |
| Route animation | 없음 / Day 전환 시 1회 / 지속 animation | 없음. 여행 중 가독성과 모바일 성능을 우선. |
| 실시간 교통 | 사용 / 사용하지 않음 | 사용하지 않음. ADR-003의 Routes Essentials 범위와 일치하며 `TRAFFIC_AWARE`는 별도 Human Approval 대상. |
| 모바일 map gesture | cooperative / greedy / none | Timeline scroll을 보호하는 cooperative 방향. 실제 기기에서 지도 pan과 page scroll 충돌을 검증한 뒤 확정. |

## 범위 밖

이 문서는 다음을 구현하거나 결정하지 않는다.

- Google Maps API key 설정 및 billing 변경
- Google Maps component 또는 provider adapter 코드
- Routes API 호출, polyline decoding, live ETA
- Places, Geocoding, 현재 위치 권한 또는 사용자 위치 저장
- Backend, Database, Authentication, 사용자 파일 업로드
