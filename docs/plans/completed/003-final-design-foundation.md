# Final Design Foundation

## 최종 디자인 결정

Human Review에서 승인된 **G. Native-like Mobile**을 App의 기본 화면으로 적용했다. A~G exploration 코드는 삭제하지 않았으며 `src/design-explorations/`에 비교 자료로 남아 있다.

## Glass 강화 방법

- NOW panel, Day selector, Travel Wallet entry, bottom navigation에 공통 Glass utility를 적용했다.
- Glass utility는 translucent background, `backdrop-filter` blur·saturation, bright border, inset highlight, elevation shadow를 함께 사용한다.
- 추상 MAP의 grid·route background가 NOW와 Day selector 아래에서 미세하게 보이도록 배치했다.
- Timeline 행은 Glass가 아닌 선형 일반 content로 유지했다.

## 적용된 Design Token

- `--surface`, `--surface-elevated`
- `--glass-surface`, `--glass-surface-strong`
- `--glass-border`, `--glass-highlight`
- `--glass-blur`, `--glass-saturation`
- `--glass-shadow`, `--glass-shadow-strong`

## 구현한 UI 구조

- safe-area를 고려한 Native-like mobile shell
- 실제 지형을 묘사하지 않는 abstract route MAP placeholder
- 실제 `nagoya-2026` 데이터의 첫 일정으로 구성한 NOW panel
- Day 1~5 selector와 Timeline 연동
- flight, transport, accommodation, meal, activity를 구분하는 선형 Timeline
- Attachment가 없음을 보여 주는 Travel Wallet empty state
- thumb reach를 위한 fixed bottom action surface

## 아직 Placeholder인 부분

- MAP은 Google Maps가 아닌 abstract route visualization이다.
- NOW는 실제 현재 시간·ETA를 계산하지 않고 선택 Day의 첫 일정만 보여 준다.
- Travel Wallet은 실제 Attachment가 없으므로 empty state만 제공한다.
- bottom action은 디자인 foundation 수준의 local interaction이다.

## 다음 Google Maps 연동 시 고려사항

- abstract MAP 영역을 실제 provider map으로 교체하되, NOW·Day selector·bottom action의 z-index를 유지한다.
- 지도 pan/zoom gesture가 floating control과 충돌하지 않는지 검증한다.
- route/marker/viewport 변경은 선택 Day state와 연결하되, Routes API와 live ETA는 별도 승인 후에 도입한다.
- 실제 지도 배경에서도 Glass text contrast와 reduced-motion을 재검증한다.
