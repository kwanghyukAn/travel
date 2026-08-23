# Travel Dashboard Domain Model

## 목표

이 문서는 정적 Travel Dashboard가 여행 일정, 예약, 교통편, 장소, 여행 문서 및 준비 Todo를 일관되게 표현하기 위한 TypeScript Domain Model을 제안한다.

여행 데이터와 Attachment는 개발 중 프로젝트에 직접 추가한다. 이 모델은 데이터를 사람이 읽고 수정하기 쉬운 구조로 유지하며, UI 표현·Google Maps API·backend와 분리한다.

## 설계 원칙

1. **일정의 종류는 discriminated union으로 구분한다.** `ItineraryItem.kind`를 기준으로 항공, 숙박, 교통, 장소, 식사, 활동 및 자유시간에 필요한 필드만 표현한다.
2. **UI와 Domain Model을 분리한다.** `cardColor`, `glassStyle`, `animationType` 같은 UI 전용 속성은 포함하지 않는다.
3. **식별자와 참조를 명시한다.** ID는 사람이 직접 수정하기 쉬운 plain string alias이며, `TripDay`, `Place`, `Reservation`, `Attachment`, `Todo`는 안정적인 ID를 가진다. 일정 항목은 필요한 ID만 참조한다.
4. **일정 날짜와 실제 시각을 구분한다.** 하루의 소속 날짜는 일본 현지의 `ISODate`로, 항공·교통 등 정확한 시각은 offset을 포함한 `ISODateTime`으로 표현한다. 시간 정보의 Single Source of Truth는 `ItineraryItem.schedule`이다.
5. **장소는 지도에 독립적이다.** 장소에는 이름, 주소, 선택적 좌표와 Google Maps URL을 저장하지만, 지도 API나 provider 의존 타입은 넣지 않는다.
6. **Attachment는 정적 asset 또는 외부 링크다.** 웹 업로드·원격 저장·사용자별 파일 관리는 모델에 포함하지 않는다.
7. **MVP에 맞게 단순하게 유지한다.** 한 일정 항목은 필요할 때 하나의 `Reservation`을 참조하고, 여러 문서는 `Attachment[]`가 아닌 `attachmentIds`로 연결한다. 공통 문서는 `Trip.attachments`에서 한 번만 정의한다.

## 핵심 Entity

| Entity | 역할 | 주요 관계 |
| --- | --- | --- |
| `Trip` | 한 번의 여행을 나타내는 최상위 aggregate | `TripDay[]`, `Place[]`, `Reservation[]`, `Attachment[]`, `Todo[]`를 소유 |
| `TripDay` | 일본 현지 날짜 기준의 하루 일정 | `ItineraryItem[]`를 시간순으로 소유 |
| `ItineraryItem` | Timeline과 NOW에 표시할 하나의 여행 활동 | `Place`, `Reservation`, `Attachment`를 ID로 참조 |
| `Place` | 공항, 역, 호텔, 관광지, 식당 등 재사용 가능한 실제 위치 | 일정 항목의 `placeId` 또는 `fromPlaceId`/`toPlaceId`로 참조 |
| `Flight` | 항공편의 운항 정보 | `FlightItem` 내부에 포함되며 선택적으로 `Reservation` 참조 |
| `Accommodation` | 체크인/체크아웃을 포함한 숙박 정보 | `AccommodationItem` 내부에 포함되며 `Place`와 `Reservation` 참조 |
| `Transport` | 항공 이외의 이동 구간 | `TransportItem` 내부에 포함되며 출발/도착 `Place`를 참조 |
| `Reservation` | 예약 번호, 상태, 예약 관련 메모의 공통 표현 | 항공, 숙박, 교통 또는 활동 일정 항목에서 참조 |
| `Attachment` | 이미지, PDF, 티켓, 예약 확인서, QR code, 외부 링크 | 일정 항목 및 Travel Wallet의 전체 목록에서 동일하게 접근 |
| `Todo` | 여행 전 또는 여행 중 준비할 작업 | 관련 일정 항목(교통 포함)을 선택적으로 참조 |

`Meal`과 `Activity`는 장소 기반 일정 항목의 세부 종류다. `free-time`은 장소나 시간이 확정되지 않은 자유시간을 표현한다.

## TypeScript 초안

아래는 구현 파일이 아닌 설계 초안이다. 실제 여행 데이터는 JSON이 아닌 TypeScript module로 관리하고, 처음에는 `src/data/trips/nagoya-2026.ts` 같은 단일 파일로 시작한다. `places`, `attachments`, `todos` 분리는 해당 파일이 충분히 커졌을 때만 검토한다. 이 초안은 외부 라이브러리 없이 TypeScript 표준 타입만 사용한다.

```ts
type TripId = string
type TripDayId = string
type ItineraryItemId = string
type PlaceId = string
type ReservationId = string
type AttachmentId = string
type TodoId = string

/** YYYY-MM-DD. TripDay의 날짜와 시간이 없는 마감일에 사용한다. */
type ISODate = string

/** Offset을 포함한 ISO 8601 datetime. 예: 2026-02-01T09:30:00+09:00 */
type ISODateTime = string

type IanaTimeZone = "Asia/Tokyo" | (string & {})

interface Coordinate {
  latitude: number
  longitude: number
}

interface Trip {
  id: TripId
  name: string
  destinationName: string
  timezone: IanaTimeZone
  startDate: ISODate
  endDate: ISODate
  days: TripDay[]
  places: Place[]
  reservations: Reservation[]
  attachments: Attachment[]
  todos: Todo[]
}

interface TripDay {
  id: TripDayId
  date: ISODate
  label?: string
  items: ItineraryItem[]
}

type ItemSchedule = TimedSchedule | DateOnlySchedule | UnscheduledSchedule

interface TimedSchedule {
  kind: "timed"
  startsAt: ISODateTime
  endsAt?: ISODateTime
}

interface DateOnlySchedule {
  kind: "date-only"
}

interface UnscheduledSchedule {
  kind: "unscheduled"
  timeNote?: string
}

interface ItineraryItemBase {
  id: ItineraryItemId
  title: string
  schedule: ItemSchedule
  notes?: string
  reservationId?: ReservationId
  attachmentIds?: AttachmentId[]
}

interface FlightItem extends ItineraryItemBase {
  kind: "flight"
  flight: Flight
}

interface AccommodationItem extends ItineraryItemBase {
  kind: "accommodation"
  accommodation: Accommodation
}

interface TransportItem extends ItineraryItemBase {
  kind: "transport"
  transport: Transport
}

interface PlaceItem extends ItineraryItemBase {
  kind: "place"
  placeId: PlaceId
}

interface MealItem extends ItineraryItemBase {
  kind: "meal"
  mealType?: "breakfast" | "lunch" | "dinner" | "snack" | "cafe"
  placeId?: PlaceId
}

interface ActivityItem extends ItineraryItemBase {
  kind: "activity"
  activityType?: "sightseeing" | "shopping" | "trekking" | "market" | "experience"
  placeId?: PlaceId
}

interface FreeTimeItem extends ItineraryItemBase {
  kind: "free-time"
  placeId?: PlaceId
}

type ItineraryItem =
  | FlightItem
  | AccommodationItem
  | TransportItem
  | PlaceItem
  | MealItem
  | ActivityItem
  | FreeTimeItem

interface Place {
  id: PlaceId
  name: string
  category:
    | "airport"
    | "station"
    | "accommodation"
    | "restaurant"
    | "cafe"
    | "attraction"
    | "shop"
    | "market"
    | "other"
  address?: string
  coordinate?: Coordinate
  googleMapsUrl?: string
  notes?: string
}

interface Flight {
  airline: string
  flightNumber?: string
  departureAirport: Airport
  arrivalAirport: Airport
}

interface Airport {
  name: string
  iataCode?: string
  placeId?: PlaceId
}

interface Accommodation {
  name: string
  placeId: PlaceId
  checkIn: ISODateTime | ISODate
  checkOut: ISODateTime | ISODate
  checkInNote?: string
  checkOutNote?: string
}

interface Transport {
  mode?: "walk" | "train" | "subway" | "bus" | "taxi" | "car" | "ferry" | "other"
  operator?: string
  serviceName?: string
  fromPlaceId: PlaceId
  toPlaceId: PlaceId
  estimatedDurationMinutes?: number
  estimatedCost?: Money
  googleMapsUrl?: string
  reservationRequired?: boolean
}

interface Money {
  amount: number
  currency: "JPY" | "KRW" | "USD" | (string & {})
}

interface Reservation {
  id: ReservationId
  status: "planned" | "requested" | "confirmed" | "cancelled"
  referenceNumber?: string
  providerName?: string
  providerUrl?: string
  notes?: string
  attachmentIds?: AttachmentId[]
}

type Attachment = ProjectAssetAttachment | ExternalLinkAttachment

interface AttachmentBase {
  id: AttachmentId
  title: string
  notes?: string
}

interface ProjectAssetAttachment extends AttachmentBase {
  source: "project-asset"
  kind: "image" | "pdf" | "ticket" | "reservation-confirmation" | "qr-code"
  path: `/${string}`
  mimeType?: string
}

interface ExternalLinkAttachment extends AttachmentBase {
  source: "external-link"
  kind: "external-link"
  url: string
}

interface Todo {
  id: TodoId
  title: string
  completed: boolean
  dueDate?: ISODate
  relatedItineraryItemId?: ItineraryItemId
  notes?: string
}
```

### 모델 사용 규칙

- `TripDay.items`의 배열 순서가 `schedule`이 같거나 시간이 없는 항목의 표시 순서다. 별도의 UI 정렬 필드는 만들지 않는다.
- 항공 및 교통의 출발·도착 시각은 해당 `ItineraryItem.schedule`에서만 읽는다. `Flight`와 `Transport`에는 중복 시간 필드를 두지 않는다.
- `Transport.mode`이 없으면 교통수단이 아직 확인되지 않은 상태다. 원본에 없는 값을 표현하기 위해 `"other"`를 임의로 사용하지 않는다.
- `Transport.reservationRequired`가 `true`이면 예약 필요가 확인된 상태이고, `false`이면 예약 불필요가 확인된 상태다. 값이 없으면 예약 필요 여부가 아직 확인되지 않은 상태다.
- `TimedSchedule`의 `startsAt`과 `endsAt`에는 각 실제 위치의 UTC offset을 포함한다. 따라서 출국·귀국처럼 timezone이 달라지는 경우도 손실 없이 표현할 수 있다.
- `TransportItem` 자체가 교통편을 나타내므로, 교통 관련 `Todo.relatedItineraryItemId`는 해당 `TransportItem.id`를 참조한다.
- `Reservation`의 Attachment와 일정 항목의 Attachment는 모두 `Trip.attachments`의 `Attachment.id`를 참조한다. 동일한 예약 확인서를 복제하지 않는다.

## Entity 관계

```text
Trip
├─ TripDay[]
│  └─ ItineraryItem[]
│     ├─ Place (선택적 ID 참조)
│     ├─ Reservation (선택적 ID 참조)
│     └─ Attachment[] (선택적 ID 참조)
├─ Place[]
├─ Reservation[]
│  └─ Attachment[] (선택적 ID 참조)
├─ Attachment[]
└─ Todo[]
   └─ ItineraryItem (선택적 ID 참조, TransportItem 포함)
```

관계는 단방향 참조로 유지한다. 예를 들어 `Place`가 자신을 사용하는 모든 일정 항목 ID를 다시 보관하지 않는다. 화면이나 Travel Wallet은 필요할 때 `Trip` 데이터에서 참조를 조회한다.

## Attachment 전략

Attachment는 업로드된 사용자 파일이 아니라 정적 프로젝트 asset 또는 외부 URL이다.

권장 경로 구조:

```text
public/
└─ trips/
   └─ nagoya-2026/
      └─ documents/
         ├─ flight-incheon-nagoya-ticket.pdf
         ├─ miyama-oan-reservation.pdf
         └─ jr-ticket-qr.png
```

위 구조를 사용하면 `ProjectAssetAttachment.path`에는 `/trips/nagoya-2026/documents/flight-incheon-nagoya-ticket.pdf`처럼 public root 기준 경로를 저장한다. `public/` 내부의 파일은 정적 웹앱에서 직접 열 수 있다.

외부 항공사·호텔·예약 사이트는 `ExternalLinkAttachment` 또는 `Reservation.providerUrl`에 URL로 저장한다. 외부 링크와 정적 asset은 모두 `Attachment`로 목록화할 수 있으므로, 일정 항목의 문서 버튼과 Travel Wallet이 동일 데이터를 사용할 수 있다.

항공권, QR 코드, 호텔 예약 확인서, 예약번호가 포함된 자료, 개인정보가 포함된 이미지/PDF는 민감한 정보를 포함할 수 있다. 이런 파일을 production public asset에 포함하기 전에는 **반드시 Human Approval을 받아야 한다.** 이 문서는 파일 접근 제어 또는 Cloud Storage를 설계하지 않는다.

## 날짜와 시간 전략

| 상황 | 표현 | 예시 |
| --- | --- | --- |
| 여행 전체와 `TripDay`의 현지 날짜 | `ISODate` | `2026-02-01` |
| 항공, 열차 등 실제 출발·도착 시각 | UTC offset을 포함한 `ISODateTime` | `2026-02-01T09:30:00+09:00` |
| 체크인·체크아웃처럼 날짜만 확정된 경우 | `ISODate` | `2026-02-03` |
| 날짜는 정해졌지만 시각이 없는 일정 | `DateOnlySchedule` | `schedule: { kind: "date-only" }` |
| 시각과 순서가 모두 미정인 일정 | `UnscheduledSchedule` | `schedule: { kind: "unscheduled", timeNote: "오후 예정" }` |

기본 여행 timezone은 `Trip.timezone`이며 일본 여행에서는 `Asia/Tokyo`를 사용한다. `TripDay.date`는 이 timezone을 기준으로 작성한다. 항공·교통의 실제 시각은 `Trip.timezone`으로 변환해 별도로 저장하지 않고, 해당 `TimedSchedule`에 원래 locale의 UTC offset을 포함해 저장한다.

`ISODate`와 `ISODateTime`은 런타임 검증기가 아니다. 실제 데이터 작성 시 형식 검토는 필요하지만, 이 단계에서는 사람이 직접 수정하기 쉬운 plain string alias로 의도를 표현한다.

## 지도 연동을 고려한 Place 전략

`Place`는 지도 provider와 무관한 위치 데이터다.

- `name`과 `address`는 사람이 읽고 수정하는 기본 정보다.
- `coordinate`는 latitude와 longitude를 한 객체로 묶어 반쪽 좌표가 저장되지 않게 한다.
- `googleMapsUrl`은 사용자가 즉시 Google Maps를 열기 위한 링크다.
- `googleMapsPlaceId`는 현재 MVP 데이터 모델에 포함하지 않는다. 향후 Google Maps API 구현 단계에서 필요할 때 별도로 검토한다.

좌표나 Google Maps URL이 아직 없어도 `Place`는 유효하다. Google Maps API, geocoding, 현재 이동 시간 조회는 이 모델의 범위가 아니며 별도 승인 후 구현한다.

## 실제 여행 데이터 예시

아래는 구조 설명을 위한 Day 1의 작은 예시다. 전체 여행 일정이나 실제 예약 정보는 옮기지 않는다.

```ts
const exampleTrip = {
  id: "nagoya-2026",
  name: "나고야 여행",
  destinationName: "나고야·기소 지역",
  timezone: "Asia/Tokyo",
  startDate: "2026-02-01",
  endDate: "2026-02-05",
  places: [
    {
      id: "incheon-airport",
      name: "인천국제공항",
      category: "airport",
      address: "인천광역시 중구 공항로 272",
    },
    {
      id: "chubu-airport",
      name: "주부 센트레아 국제공항",
      category: "airport",
    },
    {
      id: "nagoya-station",
      name: "나고야역",
      category: "station",
    },
    {
      id: "miyama-oan",
      name: "미야마 오안",
      category: "accommodation",
    },
  ],
  attachments: [
    {
      id: "flight-ticket",
      title: "제주항공 E-ticket",
      kind: "ticket",
      source: "project-asset",
      path: "/trips/nagoya-2026/documents/flight-incheon-nagoya-ticket.pdf",
      mimeType: "application/pdf",
    },
  ],
  reservations: [],
  todos: [
    {
      id: "confirm-jr-seat",
      title: "JR 지정석 예약 확인",
      completed: false,
      dueDate: "2026-01-25",
      relatedItineraryItemId: "jr-shinano",
    },
  ],
  days: [
    {
      id: "day-1",
      date: "2026-02-01",
      label: "Day 1",
      items: [
        {
          id: "flight-icn-ngo",
          kind: "flight",
          title: "제주항공 인천 → 나고야",
          schedule: {
            kind: "timed",
            startsAt: "2026-02-01T09:00:00+09:00",
            endsAt: "2026-02-01T11:00:00+09:00",
          },
          attachmentIds: ["flight-ticket"],
          flight: {
            airline: "제주항공",
            flightNumber: "예시 항공편",
            departureAirport: {
              name: "인천국제공항",
              iataCode: "ICN",
              placeId: "incheon-airport",
            },
            arrivalAirport: {
              name: "주부 센트레아 국제공항",
              iataCode: "NGO",
              placeId: "chubu-airport",
            },
          },
        },
        {
          id: "jr-shinano",
          kind: "transport",
          title: "JR 특급 시나노",
          schedule: { kind: "unscheduled", timeNote: "나고야역 도착 후" },
          transport: {
            mode: "train",
            serviceName: "JR 특급 시나노",
            fromPlaceId: "nagoya-station",
            toPlaceId: "miyama-oan",
            estimatedDurationMinutes: 150,
            reservationRequired: true,
          },
        },
        {
          id: "miyama-oan-check-in",
          kind: "accommodation",
          title: "미야마 오안 체크인",
          schedule: { kind: "date-only" },
          accommodation: {
            name: "미야마 오안",
            placeId: "miyama-oan",
            checkIn: "2026-02-01",
            checkOut: "2026-02-02",
          },
        },
      ],
    },
  ],
} satisfies Trip
```

## 검토가 필요한 결정

Human Review에서 ID 단순화, TypeScript module 데이터 관리, Place 필드, timezone 전략 및 Attachment registry 전략은 승인되었다.

현재 남은 Human Decision은 다음 하나다.

1. **민감한 Attachment의 공개 배포:** 항공권, QR 코드, 호텔 예약 확인서, 예약번호 또는 개인정보가 담긴 이미지/PDF를 production public asset에 포함하기 전에는 보안 및 개인정보 관점의 Human Approval이 필요하다.

여러 국가 여행을 위한 추가 timezone 추상화와 `googleMapsPlaceId`는 현재 MVP 범위 밖이다. 필요해질 때 별도 Human Review로 검토한다.

## 범위 밖

이 설계는 명확하게 다음을 제외한다.

- Backend
- Database
- User Upload
- Authentication
- Cloud Storage
- Google Maps API 또는 지도 UI 구현
- `src/`의 TypeScript 파일 생성 또는 수정
- 실제 전체 여행 데이터의 코드 이전

이번 단계에서는 문서만 작성한다.
