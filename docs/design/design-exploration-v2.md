# Design Exploration V2

이 문서는 실제 `nagoya-2026` 데이터를 사용하는 2차 디자인 탐색 결과다. 최종 제품 디자인이나 Google Maps 구현을 결정하지 않는다.

## Human Feedback 반영 내용

- 기존 A의 MAP 우선 구조와 B의 읽기 쉬운 Timeline을 D에서 결합했다.
- NOW, MAP overlay, 상단 비교 control, Travel Wallet shortcut에만 translucent background·backdrop blur·border highlight·layered shadow를 적용해 Glass와 일반 본문을 분명히 구분했다.
- 동일한 rounded card 반복 대신 선형 Timeline, 큰 typography, route field, edge-to-edge surface를 사용했다.
- MAP placeholder는 실제 지형·도로·Google Maps UI를 흉내 내지 않고 grid, contour-like ribbon, 추상 route line만 사용한다.
- D/E/F/G의 Day selector는 44px 높이를 기본으로 하고, G는 safe-area를 고려한 하단 action 영역에 배치했다.
- 기존 A/B/C는 `Legacy` 전환으로 보존했다.

## D. Map Glass Hybrid

MAP 위에는 확실히 보이는 Glass NOW panel과 Day selector를 두고, 아래에는 editorial 성격의 선형 Timeline을 배치한다.

- **강점:** 지도·다음 행동·날짜 선택을 빠르게 확인하면서 Timeline 읽기 흐름도 유지한다.
- **주의:** MAP 영역이 커지면 긴 일정에서 첫 스크롤이 필요하다.
- **여행 중 사용성:** 이동 직전 다음 행동을 확인하는 상황에 적합하다.

## E. Spatial Travel

추상 route field와 offset Timeline을 연결해, 일정이 카드 목록보다 하나의 진행 경로처럼 읽히게 한다.

- **강점:** MAP, route, Timeline의 연결감이 가장 강하고 사진 없이도 공간적 인상이 선명하다.
- **주의:** dark surface의 야외 대비와 장시간 읽기 피로를 실제 기기에서 검증해야 한다.
- **여행 중 사용성:** 환승·트레킹·이동 구간처럼 진행 상태가 중요한 날에 적합하다.

## F. Editorial + Floating Map

큰 serif headline과 넓은 whitespace를 중심으로 하고, 작은 route panel을 독립된 floating surface처럼 배치한다.

- **강점:** 여행 가이드·기록처럼 차분하게 하루를 읽기 좋고, card grid 인상이 가장 적다.
- **주의:** 지도 즉시성은 D/E보다 낮다.
- **여행 중 사용성:** 숙소나 카페에서 하루 전체를 검토할 때 적합하다.

## G. Native-like Mobile

edge-to-edge map field, floating NOW, fixed bottom segmented day control을 통해 thumb reach를 우선한다.

- **강점:** 한 손 사용과 Day 전환이 가장 직접적이며 native travel app에 가깝다.
- **주의:** 하단 고정 control이 Timeline 마지막 항목을 가리지 않도록 safe-area 여백을 유지해야 한다.
- **여행 중 사용성:** 이동 중 짧게 열어 다음 일정과 날짜를 전환하기 좋다.

## 비교

| 기준 | D. Map Glass Hybrid | E. Spatial Travel | F. Editorial + Floating Map | G. Native-like Mobile |
| --- | --- | --- | --- | --- |
| 신선함 | 높음 | 매우 높음 | 높음 | 높음 |
| 여행 중 사용성 | 매우 높음 | 높음 | 중간 | 매우 높음 |
| 모바일 완성도 | 높음 | 높음 | 높음 | 매우 높음 |
| 지도와 Timeline 연결성 | 높음 | 매우 높음 | 중간 | 높음 |
| Glass 표현 | 매우 높음, 선택적 | 높음, 선택적 | 높음, 최소 | 높음, control 중심 |
| 정보 가독성 | 높음 | 높음 | 매우 높음 | 높음 |
| 장시간 사용성 | 높음 | 중간~높음 | 매우 높음 | 높음 |
| Google Maps 실제 연동 확장성 | 매우 높음 | 높음 | 높음 | 매우 높음 |
| 유지보수성 | 높음 | 중간~높음 | 높음 | 높음 |

## Codex Recommendation

**추천일 뿐 최종 선택은 아니다.**

1. **D. Map Glass Hybrid:** 제품의 MAP 중심 목표, 제한적 Glass 정책, 읽기 쉬운 Timeline을 가장 균형 있게 충족한다.
2. **G. Native-like Mobile:** 실제 여행 중 한 손 조작과 빠른 Day 전환을 가장 잘 지원한다. D의 visual language와 결합 가능한 mobile interaction 방향이다.

E는 가장 실험적인 공간감, F는 가장 편안한 읽기 경험을 제공하므로 두 방향도 Human Review에서 비교할 가치가 있다.

## Human Decision

- 최종 기본 visual direction(D/E/F/G 또는 추가 결합 탐색)
- D의 MAP 우선 hierarchy와 G의 fixed bottom control을 최종적으로 결합할지
- Dark spatial surface(E)를 기본 경험으로 사용할지 또는 야간 전용 variant로 둘지
- 실제 Google Maps 연동 시 MAP 영역 높이와 floating control 밀도를 어느 수준으로 유지할지
- Glass의 blur·투명도 강도를 현재 V2 수준으로 승인할지

## 테스트

- D/E/F/G 전환
- Day 1~5 선택에 따른 실제 Timeline 변경
- 실제 제주항공 출국 및 가미코치 트레킹 데이터 렌더링
- Legacy A/B/C 전환 유지
- 390×844, 393×852, 430×932에서 mobile layout 점검
