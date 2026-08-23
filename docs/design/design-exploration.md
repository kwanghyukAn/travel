# Design Exploration

이 문서는 실제 `nagoya-2026` 여행 데이터를 사용하는 세 가지 모바일 우선 화면 방향을 비교한다. 이는 구현 가능한 탐색 결과이며, 최종 디자인 결정은 아니다.

## 공통 UX

- `NOW`는 선택한 Day의 첫 일정으로 구조를 검증한다. 실시간 현재 시각, ETA, Routes API는 사용하지 않는다.
- Day 1~5 selector는 Timeline과 schematic MAP placeholder를 함께 변경한다.
- MAP은 실제 지리·지도·Google Maps 화면을 모방하지 않는다. Day별 경로가 있음을 표현하는 추상적인 path만 표시한다.
- Timeline은 실제 항공, 교통, 숙소, 식사, 활동 데이터를 종류별 색 점과 레이블로 구분한다.
- Travel Wallet은 실제 Attachment가 비어 있으므로 문서가 없다는 empty state만 표시한다.
- Motion은 Day·디자인 전환과 Timeline의 짧은 진입 전환에만 사용한다. `prefers-reduced-motion` 환경에서는 Timeline 전환을 생략한다.

## A. Map Glass

### 핵심 철학

여행 중의 다음 행동을 지도 영역에서 바로 파악하게 하는 지도 중심 방향이다. 큰 schematic MAP 위에 NOW와 Day selector를 floating surface로 결합한다.

### 장점

- MAP, NOW, Day 선택을 한 화면 상단에 밀도 있게 배치해 이동 상황을 빠르게 파악할 수 있다.
- Glass는 floating overlay에만 한정되어 정책과 가독성을 함께 지킨다.
- 향후 실제 Google Maps 영역으로 교체하기 좋은 구조다.

### 단점

- 상단 지도 비중이 크므로 복잡한 하루에는 Timeline을 보려는 스크롤이 필요하다.
- 지도 없이도 충분한 일정에는 시각적 비중이 다소 클 수 있다.

### 실제 여행 중 사용성

공항 이동, 환승, 다음 장소 확인처럼 위치 중심 판단이 필요한 순간에 가장 직접적이다. 다만 긴 일정의 상세 확인에는 B보다 덜 편안할 수 있다.

## B. Modern Travel Journal

### 핵심 철학

여행의 하루를 자연스러운 기록처럼 읽게 하는 typography와 whitespace 중심 방향이다. Timeline이 정보 구조의 중심이고 MAP은 압축된 보조 정보다.

### 장점

- 긴 Day 일정도 차분하고 읽기 쉽게 이어진다.
- 카드 사용을 최소화해 정보가 조각나지 않는다.
- 이미지가 없어도 고급스럽고 따뜻한 인상을 유지한다.

### 단점

- 지도와 이동 경로가 필요한 순간에는 A·C보다 즉시성이 낮다.
- 빠른 야외 확인에서는 서사적 여백이 불필요하게 느껴질 수 있다.

### 실제 여행 중 사용성

아침에 하루 전체를 훑거나, 숙소에서 다음 날 계획을 점검할 때 특히 적합하다. 화면 내 위치·이동 중심 조작에는 보조 UI가 필요할 수 있다.

## C. Dark Cinematic Travel

### 핵심 철학

명암 대비와 절제된 cyan highlight로 다음 일정과 경로의 존재감을 높이는 야간용 프리미엄 방향이다. 사진 없이도 route와 시간 정보가 선명하게 보이도록 한다.

### 장점

- 어두운 환경에서 시간·다음 일정·선택 Day 대비가 강하다.
- MAP placeholder와 route를 가장 인상적으로 강조한다.
- 제한적 glow와 투명 surface로 premium mood를 만들 수 있다.

### 단점

- 강한 스타일은 장시간 읽기에서 피로를 줄 수 있다.
- 밝은 야외에서는 light 방향보다 가독성 검증이 더 중요하다.

### 실제 여행 중 사용성

저녁 이동, 야경 일정, 야간 숙소 확인에는 매력적이다. 주간 야외 사용을 전제하면 실제 기기에서 명도와 대비 검증이 필요하다.

## 비교

| 기준 | A. Map Glass | B. Modern Travel Journal | C. Dark Cinematic Travel |
| --- | --- | --- | --- |
| 여행 중 가독성 | 높음 | 매우 높음 | 높음(야간), 검증 필요(주간) |
| 지도 중심성 | 매우 높음 | 중간 | 높음 |
| 정보 밀도 | 높음 | 중간 | 높음 |
| 모바일 사용성 | 이동 중심 | 읽기 중심 | 다음 행동 중심 |
| 프리미엄 느낌 | 절제된 navigation | 따뜻한 editorial | 강한 cinematic |
| Glass UI 적합성 | NOW·지도 overlay에 적합 | 최소 사용 | 제한적 투명 surface에 적합 |
| 유지보수성 | 높음 | 가장 높음 | 높음, 색 대비 관리 필요 |
| 향후 Google Maps 연동 적합성 | 가장 높음 | 높음 | 높음 |

## Codex Recommendation

**추천안일 뿐 최종 결정은 아니다.** 실제 여행 중 다음 이동과 Day 경로를 빠르게 확인하는 목표에 가장 직접적인 **A. Map Glass**를 추천한다. Glass를 MAP overlay와 NOW에 한정해 정책을 지키며, Timeline은 일반 surface로 유지한다.

최종 선택은 Human Approval Gate에 속한다. B는 정보 읽기와 유지보수성, C는 야간 중심의 강한 분위기라는 명확한 대안으로 남긴다.

## Human Decision

- 최종 기본 디자인 방향(A/B/C)
- 기본 화면에서 MAP과 Timeline 중 어느 영역에 더 큰 비중을 둘지
- Dark Cinematic을 기본 방향이 아닌 선택 가능한 theme으로 제공할지
- 실제 Google Maps 연동 단계에서 A 또는 C의 지도 영역 높이와 overlay 밀도를 유지할지

## 테스트

- A/B/C 디자인 전환
- Day selector 변경에 따른 Timeline 갱신
- 실제 `nagoya-2026`의 제주항공·가미코치 데이터 렌더링
