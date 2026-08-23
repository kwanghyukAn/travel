# ADR-002: 최종 디자인 방향

## Status

Accepted

## Decision

**G. Native-like Mobile**을 Travel Dashboard의 공식 디자인 방향으로 채택한다.

기존 A~G Design Exploration은 비교 자료로 유지한다. 실제 App의 기본 화면은 exploration selector가 아닌 G 기반 Design Foundation을 렌더링한다.

## 핵심 원칙

- Mobile First
- Edge-to-edge
- Map Centric
- Native-like interaction
- Thumb Reach
- Clear information hierarchy
- Selective but visually strong Glass
- Timeline readability
- Minimal card usage

## G를 선택한 이유

G는 390px 수준의 작은 화면에서 MAP, NOW, Day 전환, Timeline을 가장 직접적으로 연결했다.

- 이동 중 한 손 사용에 맞는 하단 floating glass navigation과 44px 수준의 Day 1~5 control을 제공한다.
- 상단 MAP 영역은 향후 Google Maps provider를 넣을 때도 native-like shell과 floating control 구조를 유지할 수 있다.
- NOW가 지도 위에서 다음 행동을 명확히 전달하며, Timeline은 화면 아래에서 계속 읽을 수 있다.
- A의 map-centric hierarchy, B/F의 읽기 쉬운 Timeline, D의 Glass 방향을 G의 thumb-reach 구조에 결합할 수 있다.
- E의 공간적 표현은 실험적으로 강했지만, 기본 제품 경험으로는 G가 더 예측 가능하고 유지보수하기 쉽다.

## Glass 정책

Glass는 제품의 주요 시각 언어 중 하나이지만 모든 surface의 기본값은 아니다.

하단 floating Day navigation은 모바일 스크롤 성능을 우선해 live SVG displacement/refraction 대신 경량 CSS Glass를 사용한다. 이 surface는 제한적인 backdrop blur, translucent background, bright border, inner highlight, elevation으로 표현하며, 스크롤 성능을 희생하는 실시간 굴절은 제품 요구사항이 아니다.

적극적으로 사용하는 영역:

- NOW floating panel
- MAP floating control
- bottom floating Day navigation
- Bottom Sheet의 floating/header 영역

기본적으로 사용하지 않는 영역:

- Timeline 전체
- 일반 itinerary row
- 일반 text content
- 모든 card
- 모든 dialog

## Glass Acceptance Criteria

Glass surface는 단순한 낮은 opacity background가 아니라, 일반 surface와 나란히 두었을 때 즉시 구분되어야 한다.

- translucent surface
- backdrop blur와 saturation을 통한 background separation
- subtle bright border
- inner highlight 또는 light edge
- 일반 surface보다 분명한 elevation/depth
- 지도 또는 abstract spatial background가 Glass 아래에서 미세하게 보이는 구성

텍스트 대비를 희생하지 않으며, 과도한 투명도·blur·glow를 사용하지 않는다. Timeline과 일반 content는 불투명하거나 읽기 쉬운 일반 surface 위에 둔다.

## Design Token

Glass 표현은 프로젝트 소유 semantic token과 공통 CSS utility를 사용한다.

- `--surface`
- `--surface-elevated`
- `--glass-surface`
- `--glass-surface-strong`
- `--glass-border`
- `--glass-highlight`
- `--glass-blur`
- `--glass-saturation`
- `--glass-navigation-blur`
- `--glass-navigation-saturation`
- `--glass-shadow`
- `--glass-shadow-strong`

`.glass-surface`, `.glass-surface-strong`, `.glass-floating-navigation`이 token 기반의 background, border, backdrop blur, saturation, elevation을 함께 적용한다. 개별 컴포넌트에서 동일한 rgba 또는 blur 값을 반복하지 않는다.

## Day Navigation

Day 1~5 선택은 화면 하단의 **하나의 floating glass navigation**에서만 제공한다. 이 navigation은 viewport edge에서 여백을 두고 safe-area 위에 떠 있으며, Day 변경은 NOW, MAP placeholder, Timeline의 공통 상태를 갱신한다.

선택 Day는 단순한 text color가 아니라 elevation을 가진 inner surface로 표현한다. MAP 또는 다른 위치에 중복 Day selector를 두지 않는다.

## Attachment와 Travel Wallet

Attachment Domain Model은 유지한다. 정적 티켓, 예약 확인서, 이미지, PDF 또는 링크는 향후 관련 Timeline 또는 일정 항목에서 직접 접근할 수 있다.

Travel Wallet은 MVP 제품 기능에서 제거한다. 별도 Wallet 진입점, empty state, navigation item 또는 Wallet 전용 화면을 만들지 않는다.

## 범위와 후속 단계

이번 결정은 visual direction과 Design Foundation에만 적용한다. Google Maps API, Routes API, live ETA, 실제 민감한 Attachment, Backend, Database는 포함하지 않는다.

실제 Google Maps 연동 단계에서는 map viewport, marker, route line, floating control의 z-index와 gesture 충돌을 별도로 검토하고 Human Approval을 받는다.
