# Bottom Day Navigation

## 변경 내용

- MVP에서 Travel Wallet UI를 제거했다.
- Day 1~5 선택을 하단의 하나의 floating glass navigation으로 이동했다.
- Day 변경은 기존과 같이 NOW, abstract MAP placeholder, Timeline을 함께 변경한다.
- MAP 영역의 기존 Day selector와 일반 bottom action button을 제거했다.

## Travel Wallet 제거 범위

- App의 Travel Wallet 진입 버튼
- Travel Wallet empty state
- Wallet 관련 bottom navigation item
- Wallet을 위한 상태와 UI 영역

`Attachment`, `attachmentIds`, 정적 asset/external link Domain Model은 그대로 유지한다. 향후 문서는 관련 Timeline 또는 일정 항목에서 직접 접근한다.

## Bottom Glass Navigation

- screen edge에서 여백을 둔 floating capsule 형태
- safe-area 위에 배치
- `--glass-surface-navigation`, `--glass-border`, `--glass-highlight`, `--glass-blur`, `--glass-saturation`, `--glass-shadow-strong` 기반
- translucent background, blur, saturation, bright edge, inner highlight, elevation을 조합
- 선택 Day는 `glass-selected-day` elevated inner surface로 표현
- 5개 Day button은 각각 44px 높이로 유지

## 검증 범위

- 390×844, 393×852, 430×932에서 overflow, safe-area, Timeline 하단 가림, Day 전환을 확인한다.
- 실제 Google Maps, Routes API, live ETA, Attachment 문서는 이 변경에 포함하지 않는다.
