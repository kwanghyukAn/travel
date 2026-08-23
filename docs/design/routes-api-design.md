# Routes API Design

## 목적

이 문서는 승인된 Google Routes API Essentials를 사용해 `Transport` 이동 구간을 지도 경로와 예상 시간에 연결하기 위한 경계를 정의한다. 이 단계에서는 API 호출, polyline 렌더링, API key 설정 또는 UI 변경을 구현하지 않는다.

여행 Domain Model은 여행 계획의 사실을 보관하고, Routes API 결과는 그 시점의 지도 표현을 위한 외부 계산 결과로만 취급한다. API 결과가 `Transport.estimatedDurationMinutes`나 원본 일정 순서를 덮어쓰지 않는다.

```text
Trip Domain
  ↓
Route Request Adapter
  ↓
Google Routes API
  ↓
Route Response Adapter
  ↓
Map Polyline Model / Route Result Model
  ↓
Google Map Renderer 및 향후 NOW view model
```

## 1. Route 대상

Routes API 대상은 `TripDay.items` 중 `kind: "transport"`인 항목으로 한정한다. 항공, 숙소, 식사, 활동, 장소, 자유시간은 이동 경로 요청을 만들지 않는다.

또한 출발지와 도착지 `Place` 모두에 `coordinate`가 있어야 한다. 한쪽이라도 좌표가 없거나 `mode`가 없으면 추측·geocoding·URL 파싱으로 보완하지 않고 해당 구간을 건너뛴다.

| `Transport.mode` | 초기 처리 방향 | 비고 |
| --- | --- | --- |
| `walk` | `WALK` 후보 | 실제 API 지원과 지역 품질을 구현 전 확인한다. |
| `car`, `taxi` | `DRIVE` 후보 | 초기에는 `TRAFFIC_UNAWARE`만 사용한다. |
| `train`, `bus`, `subway` | `TRANSIT` 후보 | 지원 범위·일본 지역 데이터·호출 방식은 Human Decision 후 구현한다. |
| `ferry` | 자동 요청하지 않음 | TRANSIT 포함 여부를 임의로 가정하지 않는다. |
| `other`, `undefined` | 요청하지 않음 | 교통수단이 확인되지 않은 상태에는 route를 계산하지 않는다. |

`flight`는 `Transport`가 아니며 Routes API 대상이 아니다. 실제 항공 이동선을 지도에 임의로 그리지 않는다.

## 2. Domain Model 연결

Request adapter는 `TransportItem`과 `Trip.places`만 읽는다. Google 타입이나 API 응답은 Domain Model에 저장하지 않는다.

```text
TransportItem
  ├─ transport.fromPlaceId ──→ Place.coordinate
  ├─ transport.toPlaceId   ──→ Place.coordinate
  ├─ transport.mode        ──→ 내부 TravelMode
  └─ schedule              ──→ departureTime 사용 가능 여부
```

`estimatedDurationMinutes`는 원본 여행 계획에 기록된 예상치다. Route 결과의 duration은 별도의 presentation data로 보관하며, API 실패 시 원본 예상 시간은 Timeline에서 그대로 사용할 수 있다.

### Request adapter 초안

```ts
type RouteTravelMode = "WALK" | "DRIVE" | "TRANSIT"
type RoutingPreference = "TRAFFIC_UNAWARE"

interface RouteWaypoint {
  latitude: number
  longitude: number
}

interface RouteRequest {
  transportItemId: ItineraryItemId
  origin: RouteWaypoint
  destination: RouteWaypoint
  travelMode: RouteTravelMode
  routingPreference?: RoutingPreference
  /** RFC 3339 timestamp. 요청 의미가 확정된 경우에만 설정한다. */
  departureTime?: ISODateTime
}

type RouteRequestResult =
  | { kind: "request"; request: RouteRequest }
  | { kind: "unavailable"; transportItemId: ItineraryItemId; reason: "missing-coordinate" | "unsupported-mode" | "unconfirmed-mode" }
```

`routingPreference`은 `DRIVE`에만 `TRAFFIC_UNAWARE`를 설정한다. Google Routes API에서 routing preference는 `DRIVE` 및 `TWO_WHEELER`에만 적용되므로, `WALK`와 향후 `TRANSIT` 요청에는 보내지 않는다. 첫 구현에서는 실시간 교통을 사용하지 않는다.

`departureTime`은 기본적으로 생략한다. `timed` schedule의 실제 출발 시각을 transit 계산에 반영할지 여부는 Human Decision이다. `date-only` 또는 `unscheduled` 일정에 현재 시각이나 임의 시각을 넣지 않는다.

## 3. Google Routes API Request Model

API client는 내부 `RouteRequest`를 Google `computeRoutes` 요청으로 변환하는 인프라 계층이다. React component, Domain Model, Timeline component는 Google request/response 타입을 import하지 않는다.

초기 요청은 필요한 결과만 받는다.

| 필요 내부 값 | Google 응답 field mask 후보 | 용도 |
| --- | --- | --- |
| 예상 시간 | `routes.duration` | 향후 NOW/이동 정보 |
| 거리 | `routes.distanceMeters` | 선택적 지도 정보 |
| encoded polyline | `routes.polyline.encodedPolyline` | Map polyline renderer |

전체 wildcard field mask는 사용하지 않는다. Google은 필요한 field만 지정하면 응답 크기와 불필요한 연산을 줄일 수 있다고 안내한다. API request body의 `origin`, `destination`, `travelMode`, `routingPreference`, `departureTime`은 내부 request adapter의 결과에서만 채운다.

공식 참고: [Compute Routes API](https://developers.google.com/maps/documentation/routes/reference/rest/v2/TopLevel/computeRoutes), [field mask 가이드](https://developers.google.com/maps/documentation/routes/choose_fields).

## 4. Response Adapter

Response adapter는 Google의 응답 구조와 provider 오류를 앱 내부 모델로 변환한다. `RouteResult`만 Map과 NOW presentation 계층에 전달한다.

```ts
interface RouteResult {
  transportItemId: ItineraryItemId
  durationSeconds?: number
  distanceMeters?: number
  encodedPolyline?: string
  warnings: RouteWarning[]
  source: "routes-api"
}

type RouteWarning =
  | "missing-duration"
  | "missing-polyline"
  | "unsupported-mode"
  | "no-route"
  | "api-unavailable"

type RouteLoadResult =
  | { kind: "success"; route: RouteResult }
  | { kind: "unavailable"; transportItemId: ItineraryItemId; reason: RouteWarning }
```

Google duration 문자열은 adapter에서 초 단위 `number`로 변환한다. 원문 response, `google.maps` 객체, API key, 요청 헤더는 전역 상태나 Domain data에 저장하지 않는다.

## 5. Polyline Model

Map renderer는 `RouteResult` 전체나 `Transport`를 직접 해석하지 않는다. 별도 adapter가 렌더링에 필요한 값만 가진 `RoutePolyline`을 만든다.

```ts
interface RoutePolyline {
  transportItemId: ItineraryItemId
  encodedPath: string
  state: "selected" | "dim"
}
```

`encodedPath`가 없으면 `RoutePolyline`을 만들지 않는다. API가 반환하지 않은 경로를 두 Place 좌표의 직선으로 대체하지 않는다. 이는 실제 도로·대중교통 경로처럼 보이는 잘못된 표현을 방지한다.

Google Map provider renderer는 이 모델을 polyline 객체로 변환할 수 있지만, 그 객체를 React state나 Trip data에 되돌려 저장하지 않는다.

## 6. Day별 Route 처리

Day 선택은 현재 `selectedDayId` 하나를 source of truth로 사용한다.

```text
Day 1~5 선택
  ↓
선택 TripDay의 TransportItem만 추출
  ↓
좌표·mode 검증 후 RouteRequest 생성
  ↓
RouteResult를 해당 transportItemId로 연결
  ↓
RoutePolyline 생성 및 지도 표시
```

초기 Marker 결정과 일치하게, 첫 구현은 선택 Day의 route만 요청·표시하는 것을 권장한다. 비선택 Day의 dim route는 데이터가 이미 준비되어 있고 지도 가독성을 해치지 않는 후속 단계에서만 활성화한다. 이 정책은 불필요한 API 호출과 모바일 지도 혼잡을 줄인다.

선택 Day의 route가 여러 개이면 `TripDay.items`의 순서를 유지한다. Day 변경 시 Map provider instance를 재생성하지 않고 route presentation model만 교체한다.

## 7. API 비용, 호출 및 캐싱

Routes API는 비용이 발생할 수 있으므로 호출 방식은 기능 구현 전에 승인해야 한다. 정적 여행 앱이라는 특성상 runtime 요청을 기본값으로 가정하지 않는다.

| 방식 | 장점 | 위험 및 제약 |
| --- | --- | --- |
| Runtime 요청 | 사용 시점의 route 계산 가능 | 네트워크·quota·key 제한·비용과 로딩 상태를 매번 처리해야 함 |
| Build-time generation | 여행 중 네트워크와 runtime 비용 의존도를 낮춤 | 생성 절차, 재생성 시점, CI/로컬 secret 관리가 필요 |
| 개발 시 수동 생성 후 정적 결과 commit | 가장 예측 가능한 여행 중 UX | 계획이나 좌표가 바뀔 때 사람이 결과를 갱신해야 함 |

추천 초안은 **명시적으로 실행하는 개발/build-time generation 후 정적 `RouteResult`를 사용**하는 방식이다. 생성 결과에는 `transportItemId`, 생성 시각, 요청 모드, 결과 값을 기록해 데이터 출처를 추적한다. API key는 생성 환경의 secret으로만 사용하고 generated output에 포함하지 않는다.

동일한 `transportItemId`, origin/destination coordinate, travel mode, 요청 옵션 조합은 같은 cache key를 사용한다. Domain의 좌표나 mode가 바뀌면 해당 key는 무효가 된다. 별도의 backend cache, user별 cache, 위치 이력 저장은 만들지 않는다.

## 8. 실패 처리

Route 계산 실패는 Timeline이나 Day 전환을 막지 않는다.

| 실패 | 처리 |
| --- | --- |
| coordinate 누락/invalid | request를 만들지 않고 polyline을 숨김 |
| 지원하지 않는 mode | request를 만들지 않고 polyline을 숨김 |
| network error / quota 초과 / API key 문제 | `api-unavailable` 상태로 polyline을 숨김 |
| API가 route를 반환하지 않음 | `no-route` 상태로 polyline을 숨김 |
| duration 또는 polyline 일부 누락 | 있는 결과만 사용하고 warning을 기록 |

실패 시 임의의 직선 연결, 추정 ETA, 가짜 route shape를 만들지 않는다. Timeline은 Domain의 title, schedule, `estimatedDurationMinutes`를 정상적으로 표시하고, NOW는 API 기반 ETA 대신 기존 compact 상태를 유지한다.

## 9. NOW Integration

현재 NOW는 선택 Day의 첫 `ItineraryItem`에서 만든 compact view model이다. 향후 route 결과를 사용할 때도 NOW component가 Google response를 직접 받지 않는다.

```text
selected Day + NOW itinerary item
  ↓
관련 TransportItem의 RouteResult 조회
  ↓
NOW view model adapter
  ↓
선택적으로 duration/ETA 표시
```

초기 확장에서는 다음 조건을 모두 만족할 때만 route duration을 표시한다.

1. NOW가 가리키는 항목 또는 다음 행동이 `TransportItem`이다.
2. 해당 `transportItemId`의 `RouteResult.durationSeconds`가 있다.
3. Human Decision으로 ETA 표현 정책이 승인되었다.

API duration은 교통수단별 안내 시간이며 사용자 현재 위치나 live ETA가 아니다. 사용자 위치 권한, 현재 위치 기반 출발점, 실시간 교통 ETA는 범위 밖이며 별도 승인 대상이다.

## 10. Human Decision

다음 결정은 Routes API 구현 전에 Human Approval이 필요하다.

| 결정 | 선택지 | 권장 초안 |
| --- | --- | --- |
| 호출 시점 | runtime / build-time generation / 수동 정적 생성 | build-time 또는 수동 정적 생성 우선 |
| transit 지원 | `train`·`bus`·`subway` 포함 / 제외 | 일본 여행 핵심 구간이므로 지원 가능성·비용을 확인한 뒤 별도 승인 |
| ETA 표시 | 표시 / 표시하지 않음 | 초기에는 duration만, live ETA는 표시하지 않음 |
| 비용 제한 | Google Cloud quota 값과 알림 정책 | 낮은 quota와 예산 알림을 명시적으로 설정 |
| fallback | route 숨김 / 직선 연결 | route 숨김. Timeline은 계속 표시 |
| future departure time | 일정의 `timed` 출발시각 사용 / 생략 | 처음에는 생략. transit 요구사항 확정 후 재검토 |
| 비선택 Day route | 미표시 / dim 표시 | 미표시로 시작 |

Routes API의 활성화, billing, quota, API key 제한 변경은 외부 API 및 비용 관련 Human Approval Gate에 해당한다.

## 범위 제외

이 문서는 다음을 구현하거나 변경하지 않는다.

- Google Routes API 호출 코드
- Polyline renderer 또는 Map UI
- API key, HTTP referrer, billing, quota 설정
- Domain Model 변경
- 실시간 교통, `TRAFFIC_AWARE`, Routes Pro
- live ETA, 사용자 현재 위치, 위치 권한
- Backend, Database, Authentication, 사용자 파일 업로드
