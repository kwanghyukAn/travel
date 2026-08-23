# Timeline Interaction Design

## 목적

이 문서는 Timeline, Map, NOW Capsule이 하나의 선택 상태를 공유하는 상호작용 규칙을 정의한다. 사용자는 Timeline에서 일정 항목을 선택해 해당 장소 또는 이동 구간을 지도에서 빠르게 확인할 수 있어야 한다.

이 문서는 설계 단계다. Domain Model, Routes API 구조, Google Maps layer, UI 코드는 변경하지 않는다.

## 1. 상태 모델

### Source of truth

- `selectedDayId`는 Bottom Day Navigation이 관리하는 선택 Day의 source of truth다.
- `selectedItemId`는 선택 Day 안에서 사용자가 명시적으로 선택한 `ItineraryItem`의 presentation state다.
- `selectedItemId`는 Trip Domain에 저장하지 않는다. 일정의 사실이나 원본 순서와 별개인 일시적 UI 상태다.

```text
selectedDayId
  ↓
선택 Day의 Timeline items
  ↓
selectedItemId (선택 Day 내부에서만 유효)
  ↓
Map focus / Route focus / NOW Capsule view model
```

Day가 변경되면 이전 Day의 `selectedItemId`를 새 Day에 유지하지 않는다. 새 Day에서는 대표 itinerary 또는 첫 번째 주요 항목을 기본 focus로 사용하며, 실제 기본 선택 규칙은 구현 전에 별도로 확정한다.

### Timeline Item 상태

각 Timeline item은 아래 상태를 가질 수 있다. `selected`, `active`, `completed`는 동시에 적용될 수 있으므로 하나의 단일 enum으로 강제하지 않는다.

| 상태 | 의미 | 결정 기준 |
| --- | --- | --- |
| `default` | 현재 focus 대상이 아닌 일반 일정 항목 | 선택·활성·완료 조건 없음 |
| `selected` | 사용자가 tap하여 지도 focus 대상으로 고른 항목 | `item.id === selectedItemId` |
| `active` | 현재 또는 다음 행동으로 NOW Capsule이 가리키는 항목 | NOW view model adapter의 대표 일정 규칙 |
| `completed` | 사용자가 완료로 표시한 일정 항목 | 현재 MVP에서는 별도 completion data가 생기기 전까지 표시하지 않음 |

`completed`는 시간 경과만으로 자동 계산하지 않는다. 실제 완료 여부를 추측하지 않으며, 일정이 과거 시각이라는 이유만으로 completed style을 적용하지 않는다.

### 시각 우선순위

1. `selected`: 사용자의 명시적 관심 대상이므로 가장 명확한 focus 표현을 가진다.
2. `active`: NOW가 가리키는 현재/다음 행동임을 차분하게 표현한다.
3. `completed`: 향후 승인된 completion 기능이 있을 때만 낮은 강조로 표현한다.
4. `default`: Timeline의 기본 가독성을 유지한다.

`selected`와 `active`가 같을 때 중복 badge나 과한 강조를 만들지 않는다. Timeline 전체를 반복 Card 구조나 Glass surface로 바꾸지 않는다.

## 2. 사용자 행동

### Timeline item tap

```text
사용자가 Timeline item tap
  ↓
selectedItemId 변경
  ↓
선택 item에서 Place / Transport 참조 추출
  ├─ Place item → Marker focus
  └─ Transport item → Route focus
  ↓
NOW Capsule view model 갱신
```

항목은 최소 44px 수준의 touch target을 유지한다. tap 결과는 즉시 selection state를 반영하며, API 응답이나 지도 이동 완료를 기다려 Timeline selection을 지연시키지 않는다.

선택할 수 있는 대상은 현재 선택 Day의 item으로 한정한다. 다른 Day의 item을 선택하려면 먼저 Bottom Day Navigation으로 Day를 변경한다.

### Day 변경과 selection

```text
Bottom Day Navigation에서 Day 변경
  ↓
selectedDayId 변경
  ↓
이전 Day의 selectedItemId 해제
  ↓
새 Day Timeline / Marker / Route 대상 / NOW 기본 상태 갱신
```

Day 변경은 지도 viewport, Marker, route 대상과 Timeline을 함께 바꾸지만, 이전 Day의 item을 새 Day에서 선택된 것처럼 보이게 하지 않는다.

## 3. Map 연동

### Place item 선택

Place를 직접 참조하는 `place`, `meal`, `activity`, `accommodation` item을 선택했을 때의 기본 흐름이다.

```text
Timeline Place item 선택
  ↓
item.placeId 또는 accommodation.placeId 조회
  ↓
선택 Day의 MapMarkerModel에서 해당 Place 조회
  ↓
marker focus / highlight
```

- Place에 coordinate가 있으면 해당 Marker를 selected state로 강조한다.
- coordinate가 없으면 marker를 만들거나 지도 중심을 추측하지 않는다.
- 선택 item이 참조하지 않는 Marker를 실제로 제거할지, 약하게 유지할지는 Map 가독성 QA 후 구현 단계에서 결정한다.
- marker focus는 사용자 지도 조작을 무시하는 반복적인 `fitBounds`가 되어서는 안 된다. 필요한 camera 정책은 별도 Map viewport 규칙을 따른다.

### Transport item 선택

```text
Timeline Transport item 선택
  ↓
item.id로 Route UX State 조회
  ↓
available → 해당 transport route highlight
unavailable/loading/error → polyline 없음, 출발/도착 Marker만 유지
```

- `available` 상태에서만 Google Routes API가 반환한 해당 transport polyline을 강조한다.
- `unavailable`, `loading`, `error`에서는 route를 발명하거나 `DRIVE` 경로로 대체하지 않는다.
- 출발지와 도착지에 coordinate가 있으면 두 Marker를 통해 이동 맥락을 보여 줄 수 있다.
- Route focus는 선택 Day의 route 대상 범위 안에서만 동작한다. 비선택 Day route는 표시하지 않는다.

### NOW Capsule 연동

NOW Capsule은 작고 빠르게 읽히는 현재 상태 surface다. Timeline tap은 NOW의 presentation view model을 갱신할 수 있지만, 예약·긴 설명·API 오류를 NOW에 추가하지 않는다.

| 선택 item | NOW 우선 정보 |
| --- | --- |
| Place / Activity / Meal | 일정 제목과 장소 |
| Accommodation | 숙소 이름과 체크인/체크아웃 맥락 |
| Transport | 이동 제목과 목적지 |
| Flight | 항공 일정 제목과 도착/출발 공항 |

Route API duration이나 live ETA는 현재 NOW에 표시하지 않는다. 향후 추가하려면 Route UX State Design의 Human Approval 조건을 따른다.

## 4. Mobile UX

### 한 손 조작

- Timeline row 전체 또는 명확한 tap 영역을 선택 가능하게 하되, 링크·버튼이 있는 경우 의도치 않은 중첩 interaction을 만들지 않는다.
- Bottom Day Navigation은 계속 화면 하단의 thumb-reach 영역에서 Day 변경을 담당한다.
- Timeline을 읽는 중 상단 Map을 다시 조작해야만 selection 결과를 알 수 있는 구조를 피한다. selected Timeline item 자체도 충분히 명확해야 한다.

### 작은 화면과 scroll

- Timeline scroll은 정상 document flow를 유지하며, item tap이 scroll gesture와 충돌하지 않게 한다.
- 사용자가 Timeline을 스크롤해도 Map의 provider instance, selectedDayId, selectedItemId를 재설정하지 않는다.
- Timeline scroll 자체는 지도 viewport를 변경하지 않는다.
- Map pan/zoom은 Timeline scroll 위치를 변경하지 않는다.
- Bottom Glass Day Navigation이 마지막 item을 가리지 않도록 기존 bottom safe-area padding 정책을 유지한다.

### Motion과 접근성

- selection indicator, marker highlight, route focus의 transition은 짧고 1회성으로 제한한다.
- 지속 animation, 지도 위 flashing, 자동 스크롤은 사용하지 않는다.
- `prefers-reduced-motion` 사용자는 동일한 상태 변화를 즉시 확인할 수 있어야 한다.
- 색상만으로 선택 상태를 전달하지 않으며, text weight·indicator·outline 중 가독성 있는 보조 수단을 사용한다.

## 5. 변경 금지

이 설계는 다음을 변경하지 않는다.

- Domain Model 및 Trip data
- Routes API request/response adapter
- Google Maps provider, Marker adapter, Polyline renderer
- Route UX State의 `available` / `unavailable` / `loading` / `error` 의미
- Day Navigation의 `selectedDayId` source of truth

또한 다음을 도입하지 않는다.

- Transit 실패 시 `DRIVE` route 표시
- 임의 직선 route 또는 추정 polyline
- 존재하지 않는 ETA, 현재 위치, live traffic
- Backend, Database, global state library, 신규 dependency

## 6. 범위 밖 및 Human Decision

다음은 이 문서에서 결정하지 않으며, 구현 전에 Human Approval이 필요하다.

| 결정 | 선택지 | 권장 초안 |
| --- | --- | --- |
| 기본 selected item | 첫 항목 / 첫 주요 항목 / 선택 없음 | 선택 없음 또는 NOW 대표 항목. 실제 모바일 QA 후 확정 |
| item tap의 지도 camera 동작 | marker highlight만 / pan / fitBounds | highlight만 우선. 반복 auto-fit은 피함 |
| 완료 상태 입력 | 없음 / 수동 완료 / 자동 완료 | MVP에서는 없음 |
| NOW의 selection 반영 | 선택 item 반영 / Day 대표 항목 고정 | 선택 item 반영 여부를 실제 UX 검토 후 확정 |

코드 구현, Timeline visual redesign, route API 호출 변경, 지도 viewport 정책 변경은 이 문서의 범위 밖이다.
