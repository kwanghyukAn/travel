# UI Library Evaluation

> 조사일: 2026-08-21. 이 문서는 리서치 결과이며, 최종 UI 스택을 결정하거나 의존성을 추가하는 승인은 아니다.

## Project Requirements

이 제품은 여행 중 모바일에서 빠르게 다음 행동을 결정하도록 돕는 프리미엄, 지도 중심 Travel Dashboard다. 따라서 UI는 다음을 우선한다.

- 작은 화면과 옥외 환경에서도 읽기 쉬운 대비, 큰 터치 영역, 예측 가능한 조작
- 지도 위 NOW 패널·날짜 선택기·플로팅 제어, 그리고 드래그 가능한 Bottom Sheet가 공존하는 명확한 레이어 구조
- 장소 카드와 이동을 포함하는 일정 타임라인의 높은 정보 밀도 및 빠른 훑기
- Glass 효과는 지도 위 패널, NOW 카드, Bottom Sheet, 간결한 내비게이션에만 제한하고 일반 콘텐츠 표면에는 사용하지 않음
- React 19.2 + TypeScript 6 + Vite에서 동작하고, 최소 의존성·명시적 타입·유지보수 가능한 소스 구조를 유지
- 접근성(터치뿐 아니라 키보드/스크린리더/감소된 모션)과 번들 크기를 시각 효과보다 우선

현재 프로젝트에는 React/React DOM만 있으며, Tailwind나 UI 라이브러리는 아직 도입되지 않았다. 이 사실은 “기존 스타일 시스템과의 궁합”이 아니라 “새 스타일 시스템을 도입하는 비용”으로 평가했다.

## Evaluation Criteria

각 후보는 다음 기준으로 평가했다.

1. 역할과 React 19/TypeScript 적합성
2. WAI-ARIA, 포커스 관리, 키보드 및 터치 상호작용을 포함한 접근성
3. 모바일 UI 구현 적합성: Bottom Sheet, 가로 스크롤 날짜 선택기, 플로팅 지도 오버레이, 내비게이션
4. Glass 스타일·프로젝트 고유 타임라인/카드에 맞출 수 있는 스타일 자유도
5. 애니메이션, 유지보수/활성도, 번들·추가 의존성 부담
6. 소스 소유권(프로젝트에 복사되어 있는가, 패키지 내부 추상화인가)과 에이전트가 코드를 읽고 수정·테스트하기 쉬운 정도
7. 다른 UI 시스템과 함께 쓸 때의 중복 primitive, CSS 토큰, 포커스/portal 충돌 위험

등급은 **높음 / 보통 / 낮음**이며, “높음”은 제품 요구에 잘 맞는다는 뜻이지 무조건 채택해야 한다는 뜻은 아니다.

## Candidate Comparison

| 후보 | 역할·소스 소유권 | React/TS | 접근성·모바일 | 제품 요소 적합성 | 애니메이션 | 유지보수·의존성/혼용 위험 | 에이전트 친화성 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [shadcn/ui](https://ui.shadcn.com/docs) | 복사형 컴포넌트/배포 시스템. 추가한 컴포넌트 소스를 프로젝트가 소유 | React 19 지원, TS 높음 | 기반 primitive에 의존; 모바일 스타일은 직접 설계 | 높음. Card/Tabs/Popover/Sheet 패턴을 출발점으로 사용 가능 | 자체는 제한적; Motion 등 별도 | 활성 높음. Tailwind·유틸/아이콘·primitive 의존성이 함께 늘 수 있음. 다른 styled 시스템과 혼용 위험 높음 | 매우 높음: 코드가 로컬에 있고 API가 일관됨 |
| [Base UI](https://base-ui.com/react/overview/about) | 무스타일 React primitive 패키지, black-box 동작 의존성 | React 17+, TS 높음 | 높음: ARIA·포커스·키보드·포인터를 중점 검증 | 매우 높음. 스타일 제약이 없어 지도 레이어/Glass/도메인 UI에 적합 | 내장 애니메이션 라이브러리 아님 | 활성 높음. 단일 tree-shakeable 패키지이나 다른 primitive와 중복 금지 | 높음: 작은 조합형 API, LLM용 Markdown 문서 제공 |
| [React Aria Components](https://react-spectrum.adobe.com/react-aria/index.html) | 무스타일 컴포넌트 및 hook 기반 primitive 패키지 | React용, TS 높음 | 매우 높음: 접근성·국제화·다양한 입력 방식에 강점 | 높음. 날짜/선택/리스트에는 특히 강함; 지도 오버레이는 직접 스타일링 | 내장 애니메이션 아님 | 활성 높음. 단일 패키지이나 i18n 기능 범위가 넓어 단순 화면에는 과할 수 있음; primitive 혼용 위험 높음 | 높음: DOM 단위 composition과 상태 data attribute가 명확 |
| [Radix Primitives](https://www.radix-ui.com/primitives/docs/overview/introduction) | 무스타일 primitive 패키지, black-box 동작 의존성 | React/TS 높음 | 높음: ARIA 패턴·포커스·키보드 지원 | 높음. Dialog/Popover/Tabs/Toggle가 유용 | 내장 애니메이션 없음 | 성숙·활성. 개별 패키지 선택 가능하나 Base UI/React Aria와 함께 쓰면 중복 | 높음: 널리 알려진 API와 풍부한 예제 |
| [Motion for React](https://motion.dev/docs/react) | React 애니메이션 라이브러리, 패키지 의존성 | React 18.2+, React 19 안내, TS 높음 | `prefers-reduced-motion`을 구현에 반영해야 함 | 높음. sheet 전환, 날짜 선택 indicator, 카드/marker 미세 상호작용에 적합 | 매우 높음: layout, gesture, drag, presence, scroll; tree-shaking/LazyMotion 가능 | 활성 매우 높음. CSS로 충분한 효과에는 과도할 수 있음; primitive 대체품이 아님 | 높음: 선언형 API, 공식 AI 문서/예제 제공 |
| [Magic UI](https://magicui.design/docs/components) | 복사형 시각 컴포넌트 컬렉션 | React/TS·shadcn 관례 | 보통 이하: 시각 효과 중심이라 각 조각의 a11y/터치 검토 필요 | 보통. Dock·숫자·progressive blur는 참고 가능하나 핵심 화면용은 아님 | 높음, 장식적 효과 중심 | 활성. shadcn/Tailwind 및 종종 Motion 의존. 기반 시스템으로 쓰면 장식 과잉·번들 증가 | 높음(복사 코드), 단 효과 코드는 복잡할 수 있음 |
| [Aceternity UI](https://ui.aceternity.com/explore) | 복사형 프리미엄 visual component/block 컬렉션 | React/TS·shadcn registry | 보통: 모바일 반응형 예제는 있으나 landing-page 효과가 주력 | 보통. Card/Notch 등 일부만 영감으로 적합; 지도 대시보드 핵심 UI에는 부적합 | 높음: Motion 기반 효과 다수 | 활성. shadcn/Tailwind/Motion 등의 전제 및 유료 블록 혼재; 기반으로 혼용 위험 높음 | 보통~높음: 소스는 보이나 비표준 시각 코드 검토 필요 |
| [Origin UI](https://originui.com/) | Tailwind/React 복사-붙여넣기 앱 UI 컬렉션 | TS 높음, React 호환 | 보통: primitive/예제별 검증 필요 | 높음. Timeline, Navbar, 날짜·입력 패턴의 참고/복사 후보 | CSS 중심, 고급 애니메이션 제한적 | **주의:** 2026년 인수 관련 안내에서 legacy snapshot·제한적 유지보수로 설명됨. Tailwind 토큰 충돌 위험 | 높음(로컬 코드), 단 장기 upstream 의존은 낮게 평가 |
| [Headless UI](https://headlessui.com/) | Tailwind 친화 무스타일 접근성 컴포넌트 패키지 | React/TS 높음 | 높음: 완전 무스타일·접근성 표방 | 높음. Dialog/Listbox/Tabs에 적합, 복합 date/timeline은 직접 작성 | Transition 제공, Motion보다 범위 작음 | 활성. Tailwind를 채택할 때만 매력적; Base/Radix/React Aria와 primitive 중복 | 높음: API가 간결하나 로컬 소스는 아님 |
| [Ark UI](https://ark-ui.com/docs/overview/about) | Zag 상태 머신 기반 다중 프레임워크 무스타일 primitive | React/TS 높음 | 높음: 40+ 접근성 컴포넌트 | 높음. 고급 Select/Date Picker/Carousel도 제공 | 자체 transition은 스타일링으로, Motion 병용 가능 | 활성 높음. 상태 머신의 개념·API가 더 무거워 단순 MVP에는 학습/의존성 비용 | 보통: 구조는 명확하나 part/state-machine 모델이 더 복잡 |
| [Mantine](https://mantine.dev/) | 완성형 React component/design system | React/TS 높음 | 높음: WAI-ARIA·axe·키보드/VoiceOver 테스트 명시 | 높음. AppShell, Drawer, Timeline 등 즉시 사용 가능 | 보통: transition/hook 제공 | 활성 높음이나 완성형 디자인 시스템·CSS 엔진·기능 범위가 큼. shadcn 등과 혼용 금지 | 보통: API는 좋지만 override/테마 계층이 큼 |
| [MUI](https://mui.com/core/) | 완성형 Material Design component/design system | React 17+, TS 높음 | 높음, 대규모 검증 | 보통. 기능은 충분하나 Material 기본 인상을 프리미엄 지도 UI로 바꾸는 비용이 큼 | 보통 | 매우 활성이나 패키지·테마·스타일 엔진 무게가 큼. 다른 UI 시스템과 혼용 금지 | 보통: 방대한 API와 override 규칙이 필요 |
| [Vaul](https://github.com/emilkowalski/vaul) | React Drawer 패키지 | TS 제공 | 모바일 drawer/drag에는 강함 | Bottom Sheet 한 요소에는 높음 | drag/snap point 지원 | **제외 권고:** 저장소가 unmaintained라고 명시했고 최신 릴리스는 2024-12. Radix Dialog 의존 | 보통: 소스는 공개지만 유지보수 리스크가 큼 |

## Detailed Findings

### 1. shadcn/ui

- **역할:** 일반적인 npm 컴포넌트 라이브러리가 아니라, 선택한 컴포넌트의 소스 파일을 프로젝트로 가져오는 코드 배포 시스템이다. 공식 문서도 “Open Code”, “AI-ready”를 핵심 원칙으로 밝힌다. 따라서 Button, Card, Tabs처럼 로컬에서 계속 발전시킬 UI에는 특히 유리하다.
- **호환성/타입:** React 19와 Tailwind v4 지원을 문서화했다. TypeScript로 작성되지만, 이 프로젝트에는 Tailwind 및 설정·유틸·아이콘 의존성이 아직 없으므로 도입 비용은 작지 않다.
- **접근성/모바일:** shadcn 자체가 모든 행동을 만드는 것은 아니며, 선택한 registry 항목의 primitive 품질에 따라 달라진다. 모바일은 구현자가 44px 수준의 터치 영역, safe area, 가로 스크롤, 지도와 portal의 stacking context를 설계해야 한다.
- **적합성:** Day selector는 Tabs/Toggle Group을 기반으로, place card와 timeline은 직접 소유 컴포넌트로, map overlay는 Popover/Tooltip 또는 Button을 기반으로 만들기 좋다. Sheet는 복사 전 underlying drawer의 유지보수 상태를 별도로 확인해야 한다.
- **위험:** Tailwind를 스타일 기반으로 정하는 순간 디자인 시스템 선택이 된다. shadcn + Origin/Magic/Aceternity의 기본 토큰과 `cn` 유틸을 무비판적으로 섞으면 스타일·primitive가 중복된다.

### 2. Base UI

- **역할/소유권:** Radix·Material UI·Floating UI 제작진의 무스타일 React primitive다. 동작은 패키지에 의존하지만, 스타일과 제품 컴포넌트는 프로젝트가 소유한다. 단일 패키지이며 실제 사용한 컴포넌트만 tree-shaking된다.
- **호환성/타입/접근성:** React 17 이상과 Vite를 지원하고, 컴포넌트별 `Props`/`State` TypeScript namespace를 제공한다. ARIA, focus, keyboard, pointer interaction을 다루며 여러 플랫폼·스크린리더에서 테스트한다고 명시한다.
- **제품 적합성:** Popover/Tooltip/Menu는 지도 위 플로팅 제어에, Dialog와 필요한 경우의 비모달 panel은 예약 정보에, Tabs/Toggle은 날짜 선택에 적합하다. Map/Timeline/PlaceCard/모바일 navigation은 primitive가 아니라 도메인 컴포넌트로 직접 작성하는 편이 맞다. Glass는 CSS로 제한적으로 적용하면 된다.
- **애니메이션/위험:** 애니메이션은 제공하지 않는다. Motion 또는 CSS transition 중 하나와 병용할 수 있다. Base UI와 Radix/React Aria/Headless UI/Ark UI를 한 앱의 동일한 pattern에 함께 쓰지 않는다. portal을 지도보다 위에 두도록 문서의 `isolation` 레이어 지침도 검증해야 한다.

### 3. React Aria Components

- **역할:** Adobe의 무스타일 components + hooks 계층이다. 접근성뿐 아니라 국제화, 상호작용 모델, 다양한 입력 방식을 포함한다. CSS class/data attribute가 상태를 노출해 스타일링할 수 있다.
- **강점:** 여행지가 다국어·현지 형식의 날짜/시간/숫자와 연결될 가능성이 높다면 국제화의 깊이가 가장 큰 장점이다. Picker, ListBox, Button, Dialog 등 복잡한 form/selection interaction도 강하다.
- **트레이드오프:** 고유한 지도 중심 UI에는 큰 abstraction보다 Base UI 또는 Radix가 더 가볍게 느껴질 수 있다. React Spectrum(Adobe의 완성형 디자인 시스템)은 별도 후보이며, Adobe 스타일을 강제할 수 있어 여기서는 권장하지 않는다.

### 4. Radix Primitives

- **역할:** 성숙한 저수준, 무스타일 React primitive다. WAI-ARIA pattern, focus management, keyboard navigation을 처리하고, 조각별 DOM 접근을 제공한다.
- **제품 적합성:** Dialog/Popover/Tooltip/Toggle/Tabs/Scroll Area 같은 기반 요소에는 훌륭하다. 하지만 Bottom Sheet, 도메인 timeline, 지도 marker behavior까지 제공하는 시스템은 아니다.
- **판단:** 이미 Radix 기반 코드를 채택한 복사형 컴포넌트가 있을 때는 안정적인 선택이다. 새 프로젝트에서 Base UI를 foundation으로 정한다면 Radix를 동시에 foundation으로 두지 않는다. 두 시스템 모두 portal, focus trap, roving focus를 갖기 때문에 동일 역할의 혼용은 테스트 부담을 늘린다.

### 5. Motion for React

- **역할:** 이전 Framer Motion의 React 애니메이션 라이브러리다. layout animation, drag/tap/focus/in-view gesture, presence, scroll, spring을 제공하며 표준 React 컴포넌트에 선언형으로 붙는다. React 18.2+와 Vite의 별도 설정 불필요를 공식 문서가 명시한다.
- **제품 적합성:** 날짜가 바뀔 때 선택 indicator, timeline 항목의 최소한의 등장/정렬 전환, NOW panel의 상태 변화, Bottom Sheet의 보조 전환에 유용하다. 지도 자체의 camera/marker 애니메이션은 map provider API에 맡기는 편이 맞다.
- **모바일/접근성:** `whileHover`를 핵심 정보 전달에 쓰지 않고 `whileTap`도 짧고 비차단적으로 유지한다. `useReducedMotion`/`MotionConfig reducedMotion`을 적용하고, drag 제스처가 지도 pan/scroll을 가로채지 않도록 bottom sheet handle에만 제한한다.
- **번들:** 단순 fade/color 전환은 CSS가 더 작다. Motion을 승인해 도입한다면 필요한 import만 사용하고, 필요 시 `LazyMotion`을 검토한다.

### 6. Magic UI, Aceternity UI, Origin UI

세 후보는 foundation이 아니라 **시각적 영감 또는 선택적 복사 소스**로 보는 것이 안전하다.

- **Magic UI:** shadcn과 같은 설치/registry 흐름의 오픈 소스 시각 컴포넌트 모음이다. Dock, animated list, number ticker, progressive blur 등은 참고할 수 있지만 hero/background/particles 중심 효과를 여행 중 핵심 정보 화면에 그대로 쓰면 가독성과 성능을 해칠 수 있다.
- **Aceternity UI:** 대형 visual block과 Motion 효과가 풍부하다. Notch나 card interaction 같은 한두 조각을 검토할 수 있으나, 많은 항목이 marketing/hero 목적이고 일부 block은 Pro 라이선스다. 복사 전 라이선스, 의존성, 키보드·touch 접근성, reduced-motion을 각각 확인해야 한다.
- **Origin UI:** React + Tailwind copy/paste UI 중 timeline, navigation, input의 앱 UI 참고 폭이 넓고 MIT다. 다만 공식 관련 저장소 안내는 현재 Origin UI를 legacy snapshot/limited support로 설명한다. 장기 기반으로 고정하지 말고, 이해 가능한 작은 조각만 독립적으로 복사·재검증한다.

### 7. 추가 후보: Headless UI, Ark UI, Mantine, MUI, Vaul

- **Headless UI:** Tailwind를 이미 채택했다면 간단하고 접근성 있는 Dialog/Listbox/Tabs/Transition을 제공한다. 그러나 이 프로젝트는 Tailwind 미도입이므로 shadcn보다 별도의 이점은 제한적이며, 다른 primitive와 겹친다.
- **Ark UI:** Chakra UI 팀이 유지하며, Zag finite state machine 위에 40개 이상의 다중 프레임워크 primitive를 제공한다. advanced Date Picker·Carousel 등을 포함하는 점은 강점이지만 MVP의 화면 수에는 API/상태 모델이 무거울 수 있다. Base UI 또는 React Aria를 택했다면 병용하지 않는다.
- **Mantine:** 접근성 테스트와 Drawer, Timeline, AppShell 같은 완성도 높은 기능을 한 번에 제공한다. 빠른 구현은 가능하지만 강한 자체 디자인 시스템과 넓은 패키지 범위가 “지도 중심의 독자적 premium UI + 최소 의존성” 목표에는 비용이다. shadcn/Base/Radix와 섞지 않는다.
- **MUI:** 가장 크고 안정적인 완성형 생태계 중 하나이며 최신 React와 TypeScript를 지원한다. 하지만 Material Design 기본 언어와 styling/theming 계층을 충분히 덮어써야 하므로, 제품 고유의 절제된 Glass UI에는 적합도가 낮다. MUI를 선택한다면 유일한 완성형 UI 시스템이어야 한다.
- **Vaul:** 모바일 drawer에 맞는 drag/snap point API는 매력적이지만, 공식 GitHub README가 저장소를 unmaintained라고 명시한다. Bottom Sheet는 제품의 핵심 interaction이므로 이 리스크를 받아들이지 않는 것이 합리적이다. shadcn의 Sheet/Drawer 항목이 Vaul을 가리키더라도, 현재 상태를 별도로 확인해야 한다.

## Possible Stack Combinations

아래는 구현 지시가 아닌 선택지다. 모두 map provider와 무관하며, 실제 도입은 승인 후에만 한다.

### A. 최소 의존성 / 유지보수 중심

- **Foundation:** 프로젝트 소유 CSS 변수와 작은 도메인 컴포넌트
- **Primitives:** Base UI 하나만
- **Animation:** CSS transition 우선; 명확한 필요가 생길 때만 Motion for React
- **Visual source:** Origin UI의 timeline/navigation 구조를 참고하되 소스·접근성·스타일을 독립 검증

장점은 현재 Vite/React 구조에 가장 적은 시스템을 추가하고, 지도·NOW·timeline을 제품 코드로 명확히 소유한다는 점이다. 단점은 styled component의 초기 설계 작업이 필요하다는 점이다.

### B. 프리미엄 표현 / 복사 코드 소유 중심

- **Foundation:** shadcn/ui + Tailwind CSS(승인 후)
- **Primitives:** shadcn이 채택한 primitive만 사용하고, 별도의 Base/Radix/React Aria를 중복 추가하지 않음
- **Animation:** Motion for React
- **Visual source:** Magic UI/Aceternity UI에서 최대 1~2개의 검증된 micro-interaction만 복사

장점은 빠른 visual baseline과 로컬 소스 소유권이다. 단점은 Tailwind 및 registry 의존성 도입, 시각 컬렉션을 과용할 위험, UI token 통일 비용이다.

### C. 접근성·국제화 우선

- **Foundation:** 프로젝트 소유 CSS 변수/도메인 컴포넌트
- **Primitives:** React Aria Components 하나만
- **Animation:** CSS 우선, 필요 시 Motion을 reduced-motion 정책과 함께 제한 도입
- **Visual source:** 시각 라이브러리는 참고만 하고 상호작용은 React Aria pattern으로 재구현

장점은 복잡한 selection/form/date interaction과 다국어·로케일 처리가 견고하다는 점이다. 단점은 완성형 visual 스타일이 없으므로 premium polish를 직접 설계해야 한다는 점이다.

### D. 완성형 제품 UI / 빠른 프로토타입 중심

- **Foundation + primitives:** Mantine 하나만
- **Animation:** Mantine 내장 transition과 CSS; 별도 Motion은 꼭 필요한 경우만
- **Visual source:** 외부 copy/paste 컬렉션 미사용

장점은 Drawer·Timeline 등 빠른 조립이다. 단점은 시스템 전반을 독자 디자인으로 바꾸는 비용과 패키지 범위이며, 이 제품의 장기 권고안은 아니다.

## Recommendation

### 권고안일 뿐이며, 승인 전에는 채택하지 않음

현 시점의 **권고 스택은 A: Base UI + 프로젝트 소유 CSS + CSS transition 우선, 필요한 경우에만 Motion for React** 이다.

- **Foundation:** 프로젝트 소유의 작은 디자인 토큰(색, spacing, typography, elevation, z-index, safe-area)과 `NowPanel`, `MapOverlay`, `BottomSheet`, `DaySelector`, `Timeline`, `PlaceCard`, `MobileNavigation` 같은 도메인 컴포넌트. 이것이 지도 중심 정보 구조와 제한적 Glass 사용을 가장 직접적으로 보존한다.
- **Primitives:** **Base UI 하나**. Popover/Dialog/Menu/Tabs/Tooltip 등에서 포커스·키보드·pointer behavior를 맡기되 시각 레이어는 제품이 소유한다. Base UI는 React 19 호환, TypeScript API, Vite 지원, tree-shaking, 접근성 중심이라는 요구에 잘 맞는다.
- **Animation:** 단순 opacity/transform은 CSS로 유지한다. 날짜 전환, panel layout 변화, sheet gesture 등 CSS를 넘어서는 필요가 확인될 때만 **Motion for React**을 제한적으로 추가한다. 모든 animation은 `prefers-reduced-motion`을 존중해야 한다.
- **영감/복사 소스만:** Magic UI와 Aceternity UI는 polished micro-interaction 아이디어를 얻는 곳이며 foundation이 아니다. Origin UI는 timeline·day/navigation 패턴을 참조할 수 있지만 limited-support 상태 때문에 작은 소스만 검증하여 복사한다.
- **함께 쓰지 않을 것:** Base UI와 Radix, React Aria, Headless UI, Ark UI를 동일 app의 병렬 primitive 기반으로 쓰지 않는다. Mantine/MUI를 Base UI/shadcn과 섞지 않는다. shadcn을 선택한 경우에는 Base UI를 별도 foundation으로 추가하지 않는다. Vaul은 unmaintained 상태 때문에 신규 도입하지 않는다.

권고의 핵심은 “가장 화려한 컬렉션”이 아니라 **지도 위의 읽기 쉬운 정보, 모바일 interaction의 안정성, 로컬 도메인 UI의 소유권**이다. Glass는 backdrop blur와 반투명 표면을 `MapOverlay`/`NowPanel`/`BottomSheet`에만 적용하고, 불투명한 본문 카드와 충분한 대비를 기본값으로 두어야 한다.

## Questions Requiring Human Decision

다음은 `AGENTS.md`의 Human Approval Gate에 해당하므로 사람의 승인이 필요하다. 이 문서는 그 결정을 대신하지 않는다.

1. **최종 UI foundation 선택:** Base UI 중심의 소유 CSS, shadcn/Tailwind, React Aria, Mantine 등 중 무엇을 채택할지. 이는 main visual direction 및 design system 선택이다.
2. **의존성 승인:** Base UI, Motion, Tailwind/shadcn 또는 다른 UI 라이브러리를 실제 `package.json`에 추가할지. 특히 완성형 UI 시스템이나 Tailwind 도입은 architecture/dependency 정책 검토가 필요하다.
3. **Glass 사용 기준 확정:** 추천 범위(NOW panel, map overlay, bottom sheet, compact navigation)를 그대로 채택할지와 대비·blur 강도 정책. 이는 Glass UI의 전반적 사용 방식 변경에 해당한다.
4. **Bottom Sheet interaction 결정:** 지도 pan과 충돌하지 않게 고정/드래그/snap point 중 어느 수준을 MVP에 포함할지. NOW/MAP/TIMELINE의 주 흐름에 영향을 주므로 승인 없이 확대하면 안 된다.
5. **내비게이션 구조 확정:** mobile bottom navigation, floating map control, 날짜 selector의 최종 배치. 이는 overall navigation 및 map-centric layout 결정이다.

## Primary Sources

- [shadcn/ui introduction and open-code model](https://ui.shadcn.com/docs), [React 19/Tailwind v4 support](https://ui.shadcn.com/docs/tailwind-v4)
- [Base UI overview](https://base-ui.com/react/overview/about), [accessibility](https://base-ui.com/react/overview/accessibility), [Vite/tree-shaking/LLM guidance](https://base-ui.com/react/overview/quick-start)
- [React Aria components](https://react-spectrum.adobe.com/react-aria/getting-started.html)
- [Radix overview](https://www.radix-ui.com/primitives/docs/overview/introduction) and [accessibility](https://www.radix-ui.com/primitives/docs/overview/accessibility)
- [Motion for React](https://motion.dev/docs/react) and [React gestures](https://motion.dev/docs/react-gestures)
- [Magic UI components](https://magicui.design/docs/components), [Aceternity registry/CLI](https://ui.aceternity.com/docs/cli), [Origin UI repository](https://github.com/shadcn/originui)
- [Headless UI](https://headlessui.com/), [Ark UI overview](https://ark-ui.com/docs/overview/about), [Mantine accessibility](https://help.mantine.dev/q/are-mantine-components-accessible), [MUI core](https://mui.com/core/)
- [Vaul repository maintenance notice](https://github.com/emilkowalski/vaul)
