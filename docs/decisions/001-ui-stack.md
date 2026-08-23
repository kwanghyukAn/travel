# ADR-001: UI Stack

## 상태

승인됨

## 결정 일자

2026-08-21

## 배경

Travel Dashboard는 접근성과 유지보수성을 높은 수준으로 유지하면서, premium하고 모바일 우선이며 지도 중심인 UI가 필요하다.

또한 이 프로젝트에는 coding agent가 쉽게 검사하고, 수정하고, 테스트하고, 유지보수할 수 있는 UI 코드가 필요하다.

## 결정

다음을 사용한다.

- 기본 UI 컴포넌트 소스로 shadcn/ui
- primitive foundation으로 Base UI
- 스타일링에 Tailwind CSS
- 고급 애니메이션에 Motion for React
- 프로젝트 소유 design token
- 프로젝트 소유 domain component

다음과 같은 visual library는:

- Magic UI
- Aceternity UI
- Origin UI

디자인 영감 또는 선택적 source reference로만 사용할 수 있다.

이들은 추가 UI foundation이 되어서는 안 된다.

## Primitive 정책

primitive foundation은 하나만 사용한다.

Base UI가 승인된 primitive foundation이다.

새로운 사람의 architecture 결정 없이는 다음을 독립적으로 도입하지 않는다.

- Radix UI
- React Aria
- Headless UI
- Ark UI

## 애니메이션 정책

단순한 효과에는 CSS transition을 우선한다.

다음과 같은 상호작용이 필요할 때 Motion을 사용한다.

- layout animation
- presence animation
- 조정된 transition
- gesture
- 복잡한 상태 전환

모든 Motion 사용은 reduced-motion 환경설정을 존중해야 한다.

## Glass UI 정책

Glass UI는 다음에 사용할 수 있다.

- NOW floating panel
- map overlay
- bottom sheet
- 간결한 navigation surface

Glass UI는 다음의 기본 처리 방식이 되어서는 안 된다.

- timeline content
- place card
- 일반 content surface
- 모든 dialog

시각 효과보다 가독성을 우선한다.

## Bottom Sheet MVP

MVP에는 복잡한 drag/snap 동작을 포함하지 않는다.

다음과 같은 단순한 controlled state로 시작한다.

- closed
- partial/open

고급 drag 및 snap interaction에는 이후 UX 검토가 필요하다.

## 소스 소유권

애플리케이션 소스 코드가 로컬에 소유되는 UI 구현을 우선한다.

shadcn 컴포넌트는 Travel Dashboard design system에 맞게 수정할 수 있다.

복사한 visual component를 변경할 수 없는 외부 코드로 취급하지 않는다.

## 기각된 대안

### Base UI + custom CSS만 사용

아키텍처 측면에서는 깔끔하지만, 이 제품에 필요한 foundational UI 작업이 너무 많다.

### Mantine / MUI

유용한 완성형 design system이지만, 원하는 수준보다 더 큰 시각적·아키텍처적 범위를 도입한다.

### 여러 primitive system

focus, portal, interaction system이 겹치면 복잡성과 테스트 비용이 증가하므로 기각했다.
