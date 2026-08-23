# Route UX State Design

## 목적

이 문서는 승인된 **Runtime Routes API + graceful fallback** 전략을 사용자가 지도에서 이해할 수 있는 UI 상태로 정의한다.

Route 상태는 지도 표현을 위한 presentation state다. Trip Domain의 사실, `Transport.estimatedDurationMinutes`, itinerary 순서, Place coordinate를 변경하거나 덮어쓰지 않는다.

```text
선택 Day의 Transport
  ↓
Routes API 결과
  ↓
Route UX State
  ↓
Map layer / NOW Capsule / Timeline
```

## 1. Route 상태 정의

각 route 대상 `TransportItem`은 다음 중 하나의 상태를 가진다.

| 상태 | 조건 | Polyline | 핵심 의미 |
| --- | --- | --- | --- |
| `available` | API 응답에 유효한 encoded polyline이 있음 | 지도에 표시 | 확인된 외부 route 결과가 있다. |
| `unavailable` | 요청 조건은 충족했으나 API가 route를 반환하지 않음 | 표시하지 않음 | 해당 시점·구간의 route 결과가 없다. |
| `loading` | 유효한 요청을 전송했고 응답 대기 중 | 이전 선택 Day의 route를 유지하지 않음 | 현재 선택 Day의 route를 확인 중이다. |
| `error` | network, quota, API key, 응답 형식 등으로 요청 실패 | 표시하지 않음 | route를 지금 불러올 수 없다. |

좌표 누락, 지원하지 않는 교통수단, `mode` 미확정으로 request를 만들 수 없는 경우는 API 오류가 아니다. 해당 `TransportItem`은 route 대상에서 제외하며 지도에는 polyline을 표시하지 않는다. 필요 시 presentation 계층에서는 `unavailable`과 구분되는 내부 이유를 유지할 수 있지만, 사용자에게 추측성 메시지를 노출하지 않는다.

### 상태 전이

```text
선택 Day 변경
  ↓
route 대상 Transport 없음 ─────────────→ unavailable
  ↓
route request 생성
  ↓
loading
  ├─ encoded polyline 수신 ────────────→ available
  ├─ API 정상 응답, route 없음 ─────────→ unavailable
  └─ 요청/응답 실패 ───────────────────→ error
```

Day 변경 중에는 이전 Day의 polyline을 새 Day 경로처럼 남겨 두지 않는다. 응답 전에는 지도와 Marker가 선택 Day를 반영하고, route만 `loading` 상태가 된다.

## 2. UI 표현

### Map layer

| 상태 | 지도 표현 |
| --- | --- |
| `available` | 선택 Day의 확인된 polyline을 accent color와 충분한 대비로 표시한다. Marker보다 낮은 provider z-index를 유지한다. |
| `loading` | Marker와 basemap은 유지한다. route 영역에 가짜 line, spinner overlay, 지도 전체를 가리는 panel을 만들지 않는다. 필요하면 비시각적 loading 상태만 제공한다. |
| `unavailable` | polyline을 숨긴다. 선택 Day Marker와 fitBounds의 marker fallback은 정상 동작한다. |
| `error` | polyline을 숨긴다. 지도는 사용 가능하게 유지하며, 오류 때문에 Marker·Timeline·Day Navigation을 막지 않는다. |

`available` 상태의 polyline은 Google Routes API가 반환한 geometry만 사용한다. `unavailable` 또는 `error` 상태에서 두 Marker를 직선으로 잇거나, 실제 도로·철도처럼 보이는 추정 경로를 그리지 않는다.

### NOW Capsule

NOW Capsule은 선택 Day의 대표 itinerary 정보를 우선으로 한다. Route UX State는 보조 정보이며, route 상태 자체가 NOW의 주요 콘텐츠를 대체하지 않는다.

| 상태 | NOW 표현 |
| --- | --- |
| `available` | 향후 Human Approval로 duration/ETA 표현이 승인된 경우에만, 해당 transport의 확인된 RouteResult duration을 보조 정보로 사용할 수 있다. 현재는 title·목적지 중심 구조를 유지한다. |
| `loading` | 기존 Domain 기반 title·목적지를 유지한다. 존재하지 않는 남은 시간이나 ETA placeholder를 표시하지 않는다. |
| `unavailable` | route 미표시를 오류처럼 강조하지 않는다. NOW는 선택 Day의 일정 정보를 계속 보여 준다. |
| `error` | route 오류 메시지를 NOW에 강제로 넣지 않는다. 일정 title·목적지는 계속 표시한다. |

API duration은 사용자 위치 기반 live ETA가 아니다. `available`이라도 이를 현재 이동 시간이나 도착 보장 시간으로 표현하지 않는다.

### Timeline

Timeline은 Trip Domain의 itinerary source of truth다. Route 상태가 Timeline의 항목, 순서, 시간, 교통수단, 원본 예상 시간을 변경하지 않는다.

| 상태 | Timeline 표현 |
| --- | --- |
| `available` | 기존 transport row를 정상 표시한다. route가 있다는 별도 badge를 기본으로 추가하지 않는다. |
| `loading` | Timeline은 지연 없이 정상 표시한다. |
| `unavailable` | transport title, 출발/도착 Place, 원본 `estimatedDurationMinutes`가 있으면 이를 그대로 표시한다. |
| `error` | Timeline은 정상 표시한다. route API 오류를 일정 자체의 오류로 표시하지 않는다. |

Timeline의 `estimatedDurationMinutes`는 원본 여행 계획 데이터이며 API route duration의 fallback 값이나 대체 값으로 쓰지 않는다. 두 값은 같은 의미라고 가정하지 않는다.

## 3. 접근성 및 가독성 원칙

- 지도 polyline만으로 이동 여부를 전달하지 않는다. Timeline의 텍스트 정보는 모든 상태에서 유지한다.
- 색상만으로 `available` 여부를 구분하지 않는다. 단, 현재 MVP에서는 route 상태를 별도 사용자 메시지로 노출하지 않아도 된다.
- loading과 error가 지도 조작, Day 변경, Timeline scroll을 막지 않는다.
- route가 없는 상태를 경고색·실패 배너로 과장하지 않는다. Transit data가 없는 것은 사용자의 일정 데이터 오류가 아닐 수 있다.
- Bottom Day Navigation, NOW Glass Capsule, Marker의 역할과 z-index 정책은 기존 Map Layer Design을 유지한다.

## 4. 금지사항

다음은 Route UX State에서 하지 않는다.

- `TRANSIT` 결과가 없을 때 `DRIVE` route를 표시하는 것
- origin/destination을 임의의 직선으로 연결해 실제 경로처럼 보이게 하는 것
- API가 반환하지 않은 ETA, 이동시간, 거리, route shape를 표시하는 것
- `unscheduled` 또는 `date-only` 일정에 임의 출발 시각을 생성하는 것
- API 결과를 Trip Domain data로 기록하거나 원본 일정 데이터를 덮어쓰는 것
- route 오류 때문에 Timeline, Marker, NOW, Day Navigation을 숨기거나 비활성화하는 것

## 5. 현재 구조 유지

이 문서는 다음 구조를 변경하지 않는다.

```text
Transport Domain
  ↓
Route Request Adapter
  ↓
Google Routes API
  ↓
Route Response Adapter
  ↓
RoutePolyline / Route UX State
  ↓
Google Map Renderer
```

변경 금지 대상:

- Domain Model
- Routes API request/response adapter
- Google Maps provider와 Map layer
- polyline 생성 및 renderer 구조
- Day Navigation, Timeline, NOW view model의 기존 source of truth

이 문서는 새 dependency, Backend, Database, static route data, live ETA를 도입하지 않는다.

## 범위 밖

- Route API 호출 retry 정책
- session cache 구현
- route 상태를 위한 UI component 구현
- Transit provider 또는 외부 route provider 도입
- 현재 위치, live traffic, navigation mode
