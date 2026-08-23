# Liquid Glass POC Comparison

## 기존 rdev POC 실패 원인

`rdev/liquid-glass-react` POC는 투명도와 blur는 제공했지만, 실제 Timeline DOM의 세로선·텍스트가 navigation edge에서 굴절되거나 displacement 되는 모습을 Chromium 화면에서 확인하지 못했다. 따라서 이번 비교의 대상에서 제외했으며, 제품 기본 화면에서는 더 이상 사용하지 않는다. 이전 실험 기록은 [005-liquid-glass-navigation-poc.md](../plans/completed/005-liquid-glass-navigation-poc.md)에 보존한다.

## 비교 조건

- 실제 `nagoya2026Trip` Timeline 위에 `position: fixed` 성격의 floating navigation을 직접 배치했다.
- navigation 뒤에 footer, 전폭 background strip, opaque wrapper를 두지 않았다.
- 두 POC는 모두 Day 1~5, 선택 상태, Day 전환, 44px 버튼 높이, safe-area offset을 공유한다.
- 비교 selector는 개발 환경에서만 표시되며, 제품용 UI가 아니다.
- 검증 기준은 Chromium의 390 x 844 모바일 viewport이다. 실제 Android 기기 Chrome 검증은 아직 수행하지 않았으므로 출시 전 별도 확인이 필요하다.

## A. @samasante/liquid-glass

### 구현 방식

`Glass`의 Material mode로 실제 Day navigation DOM을 감싼다. Chromium에서는 `backdrop-filter: url(...)` 기반의 live backdrop refraction을 사용하며, navigation 자체는 약한 무색 cool tint만 가진다. Day label은 library의 crisp children layer로 유지된다.

주요 optics는 `strength`, `depth`, `bend`, `bendWidth`, `dispersion`, `frost`, `specular`, `sheen`, `glow`와 `radius={30}`이다. 이 값들은 navigation을 진한 색으로 덮지 않고 edge의 meniscus/refraction을 우선하도록 조정했다.

### 실제 refraction 여부

성공. 390 x 844 Chromium 화면에서 navigation 뒤 Timeline의 cyan dot, 세로선, 텍스트 획이 glass 상단 edge와 내부에서 휘어 보였다. Timeline 원본은 navigation 외부에서는 정상 위치와 형태를 유지하므로, 단순 blur가 아니라 lens 영역의 displacement임을 비교할 수 있다.

### 모바일 결과

- Day 1~5가 모두 표시되고 각 버튼의 높이는 44px이다.
- Day 전환 시 NOW, route placeholder, Timeline이 실제 Trip 데이터로 함께 바뀐다.
- navigation 바깥의 별도 footer/background strip은 없다.
- 선택 Day는 강한 solid white pill 대신 약한 translucent inner lens와 typography weight로 구분한다.

### 장점

- 실제 live DOM backdrop을 Chromium에서 굴절할 수 있다.
- 선택 상태와 text readability를 유지하면서 edge refraction을 확인할 수 있다.
- 별도 canvas snapshot이나 fake background가 필요 없다.

### 단점

- live backdrop displacement는 Chromium/Edge 중심 기능이다. Safari/Firefox에서는 tint, frost, edge light는 유지되지만 live backdrop bend는 제한된다.
- SVG/backdrop filter는 scroll 중 GPU 비용을 유발할 수 있으므로, 실기기에서 긴 Timeline 스크롤을 다시 확인해야 한다.

## B. liquid-glass-web-react

### 구현 방식

동일한 Day navigation DOM을 `LiquidGlass`로 감쌌다. 이 renderer는 SVG filter를 **자기 children**에 적용한다. 따라서 fixed navigation의 sibling인 Timeline DOM을 source로 displacement 하지 않는다.

주요 props는 `strength={0.16}`, `depth={14}`, `blur={1.5}`, `chromaticAberration={0.36}`, `edgeHighlight={0.42}`, `glow={0.12}`, `radius={30}`이다.

### 실제 refraction 여부

실패. renderer가 Timeline을 샘플링하지 않고 Day labels를 포함한 자기 navigation children을 filter source로 사용했다. 그 결과 Timeline 세로선이나 텍스트가 navigation edge에서 실제로 굴절되는 효과는 확인되지 않았고, Day label 자체가 심하게 왜곡되어 읽기 어려워졌다.

### 모바일 결과

- Day buttons의 click 동작은 유지된다.
- 그러나 navigation 중앙의 text readability와 선택 상태가 손상된다.
- 실제 Timeline DOM의 live refraction이라는 비교 핵심 기준에는 맞지 않는다.

### 장점

- SVG displacement, chromatic aberration, edge highlight의 제어 범위가 명시적이다.
- standalone visual source 또는 renderer가 소유한 content를 왜곡하는 용도에는 사용할 수 있다.

### 단점

- 현재의 fixed overlay + sibling Timeline 구조에서는 실제 배경 DOM을 굴절할 수 없다.
- navigation controls까지 filter source가 되어 모바일 조작 UI에는 부적합하다.
- 요구한 “crisp controls 위로 live Timeline을 굴절”하려면 별도 source/stage 구조가 필요하며, 이는 비교 범위의 동일 UI 조건을 벗어난다.

## 비교

| 기준 | A. @samasante/liquid-glass | B. liquid-glass-web-react |
| --- | --- | --- |
| 실제 Timeline edge refraction | 확인됨 (Chromium) | 확인되지 않음 |
| text readability | 유지됨 | Day label이 크게 왜곡됨 |
| 모바일 상호작용 | Day 전환 정상, 44px target | click은 가능하나 표시 품질 저하 |
| background strip 필요 여부 | 없음 | 없음 |
| integration complexity | 현재 fixed overlay 구조에 직접 적용 가능 | sibling DOM을 source로 삼지 못해 추가 stage 설계 필요 |
| browser support | live bend는 Chromium/Edge 우선 | SVG filter 자체의 브라우저 차이와 source 구조 제약 존재 |
| 성능 관찰 | 짧은 scroll/Day 전환에서 눈에 띄는 끊김 없음 | 짧은 전환은 동작하지만 읽기 어려운 왜곡 발생 |
| 최종 시각 품질 | glass와 일반 surface가 명확히 구분됨 | 모바일 navigation으로는 부적합 |

## Codex Recommendation

추천은 **`@samasante/liquid-glass`**이다. 이 후보만 현재의 실제 Timeline DOM 위 fixed navigation 구조에서 핵심 acceptance criteria인 edge refraction과 readable controls를 동시에 충족했다.

이는 최종 라이브러리 선택이 아니다. Safari/Firefox fallback의 허용 수준, 실제 Android Chrome 기기 성능, 최종 bottom 위치에서의 refraction 가시성은 Human Gate에서 결정해야 한다.

## 기존 POC

`liquid-glass-react`는 dependency와 제품 기본 화면의 renderer에서 제거했다. 이후 Human Review에서 모바일 scroll 성능을 우선하기로 결정하여 `@samasante/liquid-glass`와 `liquid-glass-web-react`도 제품 기본 화면과 dependency에서 제거했다. 이 비교 문서와 이전 POC 기록은 연구 자료로만 유지한다.
