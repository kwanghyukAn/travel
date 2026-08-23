# Release Candidate Checklist

## 목적

이 문서는 현재 Travel Dashboard MVP를 실제 여행 중 사용할 수 있는지 확인하기 위한 Release Candidate 검증 기준이다. 각 항목은 실제 기기 또는 해당 크기의 Chromium 모바일 viewport에서 확인한다.

검증 중 발견한 결함은 재현 조건, 선택 Day, 선택 Timeline 항목, API 상태를 함께 기록한다. 확인되지 않은 이동 경로, ETA, 장소 정보, 예약 정보는 만들거나 표시하지 않는다.

## 1. Mobile Viewport Checklist

아래 세 viewport에서 같은 항목을 확인한다.

| Viewport | 확인 결과 | 비고 |
| --- | --- | --- |
| 390 × 844 | [ ] Pass / [ ] Fail | 기준 모바일 크기 |
| 393 × 852 | [ ] Pass / [ ] Fail | 유사 Android viewport |
| 430 × 932 | [ ] Pass / [ ] Fail | 대형 모바일 viewport |

### 공통 확인 항목

- [ ] 가로 scroll 또는 horizontal overflow가 없다.
- [ ] Bottom Glass Navigation이 화면 가장자리와 safe area를 침범하지 않는다.
- [ ] Day 1~5 각 탭이 약 44px 이상의 touch target을 제공한다.
- [ ] 선택 Day 표현이 일반 Day와 명확히 구분되며, Glass 투명성을 깨지지 않는다.
- [ ] NOW Capsule이 지도 marker와 route의 주요 확인 영역을 과도하게 가리지 않는다.
- [ ] NOW Capsule, Bottom Navigation, 지도 floating control의 Glass surface가 읽기 쉬운 대비를 유지한다.
- [ ] Timeline 텍스트가 자연스럽게 줄바꿈되며 잘리거나 겹치지 않는다.
- [ ] Timeline 최하단 항목을 navigation 위로 완전히 스크롤할 수 있다.
- [ ] 지도 pan 및 pinch zoom 후 Timeline scroll과 충돌하지 않는다.
- [ ] 지도와 Timeline의 스크롤·touch 반응이 여행 중 사용할 수 있는 수준으로 자연스럽다.

## 2. Feature Checklist

### Day Switching

- [ ] Bottom Glass Navigation에서 Day 1~5를 각각 선택할 수 있다.
- [ ] Day 변경 시 Timeline, NOW Capsule, 선택 Day marker가 함께 변경된다.
- [ ] Day 변경 중 이전 Day의 polyline이 새 Day 경로처럼 남아 있지 않다.
- [ ] Day 변경 후 selected Timeline item 상태가 초기화된다.

### Timeline Selection

- [ ] 각 Timeline row는 touch target을 제공하고 선택할 수 있다.
- [ ] `default`, `selected`, `completed` presentation 상태가 의도대로 구분된다.
- [ ] 예약이 연결된 항목에는 예약 상태 indicator가 표시된다.
- [ ] 실제 attachment가 연결된 항목에만 첨부 문서 indicator가 표시된다.
- [ ] 선택 상태가 title, schedule, type indicator의 가독성을 해치지 않는다.

### Map Focus

- [ ] 좌표가 있는 Place Timeline item 선택 시 해당 marker가 강조되고 지도 camera가 해당 장소로 이동한다.
- [ ] RoutePolyline이 있는 Transport item 선택 시 해당 route가 강조되고 route bounds에 맞춰 지도 camera가 이동한다.
- [ ] RoutePolyline이 없는 Transport item 선택은 fake route, 직선 경로, fake ETA를 만들지 않는다.
- [ ] marker/route focus 후에도 Day Navigation과 Timeline scroll이 정상 동작한다.

### Attachment and Reservation

- [ ] attachment가 있는 Timeline item에서 문서 수와 문서 목록을 확인할 수 있다.
- [ ] project-asset 이미지 attachment는 preview로 열리고, PDF 및 external link는 새 탭으로 열린다.
- [ ] attachment가 없는 item에는 가짜 문서 또는 빈 문서 버튼이 표시되지 않는다.
- [ ] reservation이 연결된 item에서 상태와 확인된 상세 정보만 표시된다.
- [ ] 예약 번호·예약처·문서가 없는 경우 placeholder나 추측 값이 표시되지 않는다.

### Todo / Preparation

- [ ] Preparation floating action으로 Todo 목록을 열고 닫을 수 있다.
- [ ] Todo 완료 상태를 탭으로 변경할 수 있다.
- [ ] Todo 완료 변경은 local presentation state에만 적용되며 초기 Trip data를 수정하지 않는다.
- [ ] Bottom Navigation 및 safe area와 Todo UI가 겹치지 않는다.

## 3. API Checklist

### Google Maps JavaScript API

- [ ] `VITE_GOOGLE_MAPS_API_KEY`는 `.env.local`에만 설정되어 있고 소스 코드 또는 커밋 대상 파일에 포함되지 않는다.
- [ ] Google Cloud Console의 웹사이트 제한이 실제 검증 origin을 포함한다.
- [ ] 필요한 Maps JavaScript API가 활성화되어 있다.
- [ ] API key가 없거나 사용할 수 없는 경우 지도 안내 상태가 표시되고 Timeline과 Day Navigation은 계속 사용할 수 있다.

### Google Routes API

- [ ] Routes API가 프로젝트와 API key에서 활성화되어 있다.
- [ ] 좌표와 지원 mode가 모두 있는 Transport만 request 대상이 된다.
- [ ] `available`은 Google API가 유효한 encoded polyline을 반환한 경우에만 표시된다.
- [ ] `loading` 중 Marker와 Timeline은 계속 사용 가능하며 이전 Day route를 표시하지 않는다.
- [ ] `unavailable`에서는 polyline을 숨기고 Marker/Timeline을 유지한다.
- [ ] `error`에서는 polyline을 숨기고 지도, Timeline, Day Navigation을 계속 사용 가능하게 유지한다.
- [ ] TRANSIT 결과가 없을 때 DRIVE route로 대체하지 않는다.

## 4. Data Checklist

### Place Data

- [ ] marker 또는 route 대상 Place에 coordinate가 있는지 확인한다.
- [ ] coordinate가 없는 Place는 marker/route 대상에서 제외되며 임의 좌표를 사용하지 않는다.
- [ ] address와 `googleMapsUrl`은 원본에서 확인된 경우에만 표시한다.

### Attachment Data

- [ ] Attachment registry의 각 ID가 실제 정적 asset 또는 외부 링크를 가리킨다.
- [ ] project asset 경로는 `/public` 기준으로 실제 존재하는 파일과 일치한다.
- [ ] 민감한 항공권, QR 코드, 예약 확인서, 개인정보 포함 자료를 public asset에 추가하기 전 Human Approval을 받는다.
- [ ] 파일이 아직 없는 경우 Attachment registry에 가짜 path를 추가하지 않는다.

### Reservation Data

- [ ] Timeline의 `reservationId`가 Trip reservation registry의 실제 항목을 참조한다.
- [ ] status, providerName, referenceNumber, notes는 원본에서 확인된 정보만 사용한다.
- [ ] 누락된 예약 정보는 optional field를 생략하며 placeholder 또는 추측 값으로 채우지 않는다.
- [ ] reservation attachment ID가 있으면 Attachment registry의 실제 항목을 참조한다.

## 5. Release Decision

- [ ] 모든 필수 viewport와 Feature Checklist 항목이 통과했다.
- [ ] Google Maps 및 Routes API의 실패 fallback을 확인했다.
- [ ] 민감한 정보가 public asset 또는 소스에 포함되지 않았다.
- [ ] `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, `git diff --check`가 통과했다.
- [ ] Human Approval 없이 production deployment, billing, public URL 또는 production 환경 설정을 변경하지 않았다.

모든 필수 항목이 통과해도 실제 배포는 별도의 Human Approval Gate다.
