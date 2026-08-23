# Liquid Glass Navigation POC

## 목적

기존 CSS backdrop glass만으로는 Bottom Day Navigation이 불투명한 floating pill처럼 보인다는 Human Review 피드백을 반영했다.

이 문서는 당시 `liquid-glass-react`를 Bottom Day Navigation 하나에만 적용했던 POC 기록이다. NOW panel, Timeline, 일반 surface에는 적용하지 않았다. Human Review에서 실제 Timeline DOM edge refraction이 확인되지 않아 이 POC는 실패로 확정되었고, 해당 dependency와 renderer는 제품 기본 화면에서 제거되었다.

## 선택 이유

`liquid-glass-react`는 SVG displacement filter를 이용한 edge bending, background refraction, chromatic aberration을 표방했다. 그러나 이 프로젝트의 fixed overlay + 실제 Timeline DOM 구조에서는 요구한 효과를 충족하지 못했다. 기존 semantic CSS glass token은 일반 backdrop glass가 적합한 surface를 위해 유지한다.

## 적용 구조

- `BottomDayNavigation`을 `LiquidGlass`로 감쌌다.
- `liquid-day-navigation-host`는 라이브러리가 여러 sibling layer를 출력하는 구조를 fixed navigation 안에서 같은 위치에 겹치도록 정렬한다.
- 실제 `role="tablist"`와 Day 1~5 button은 LiquidGlass의 child로 유지한다.
- 선택 Day는 solid white pill 대신 반투명 gradient, inset highlight, typography 강조를 사용한다.
- navigation 외부에는 footer, background strip, underlay를 두지 않는다. LiquidGlass는 실제 Timeline DOM 위에 직접 floating한다.

## 적용 props

| Prop | 값 | 의도 |
| --- | --- | --- |
| `mode` | `"prominent"` | Chromium에서 edge refraction을 우선 확인한다. |
| `displacementScale` | `82` | 작은 56px capsule에 맞춘 displacement 강도다. |
| `blurAmount` | `0.12` | 실제 Timeline text와 line이 glass 뒤에 보이도록 낮춘다. |
| `saturation` | `155` | background color separation을 유지한다. |
| `aberrationIntensity` | `2.4` | edge에 절제된 chromatic separation을 제공한다. |
| `elasticity` | `0` | fixed mobile navigation의 위치를 안정적으로 유지한다. |
| `cornerRadius` | `30` | 모바일 floating capsule 비율을 유지한다. |

## 기존 CSS Glass와 차이

기존 `.glass-floating-navigation`은 backdrop blur, translucent color, border, shadow의 조합이었다. 이 POC의 navigation은 별도의 SVG displacement/filter layer와 library-provided edge highlight를 사용한다.

따라서 navigation 주변의 Timeline text, color, route/timeline background는 단순히 흐려지는 데 그치지 않고 edge에서 굴절·이동하는 liquid glass object로 표현된다. 일반 CSS token과 utility는 NOW panel 및 미래의 일반 glass surface를 위해 삭제하지 않는다.

## Chromium 결과 및 한계

Chromium desktop 및 390px Android Chrome 수준 viewport에서 확인했다.

- Bottom Day Navigation은 fixed floating capsule과 safe-area 여백을 유지한다.
- Day 1~5의 44px touch target과 Day 전환에 따른 NOW/MAP placeholder/Timeline 변경이 유지된다.
- SVG displacement filter layer와 backdrop filter가 렌더링된다.
- 별도 Canvas underlay와 nav tint를 제거했다. navigation은 Timeline text, vertical line, category dot 위에 직접 floating하며, 외부 background strip이나 opaque footer는 없다.
- 실제 Timeline content가 glass 뒤에 비치고 44px Day control은 유지된다.
- 그러나 Chromium에서 `filter: url(...)`와 backdrop filter가 적용된 상태에서도 edge bending/background displacement는 육안으로 명확하지 않다. 따라서 현재 POC는 Liquid Glass Acceptance Criteria 2를 충족하지 못하며 성공으로 간주하지 않는다.
- 실제 Google Maps, Routes API, live ETA, 민감한 Attachment는 포함하지 않았다.

## Safari / Firefox 제한

라이브러리 공식 README에 따르면 Safari와 Firefox에서는 displacement가 보이지 않아 효과를 부분적으로만 지원한다. 해당 브라우저에서는 backdrop blur와 투명한 surface는 남지만 Chromium에서 확인한 refraction/edge displacement와 동일하게 보장되지 않는다.

## 성능 및 interaction

SVG filter와 backdrop filter를 사용하므로 POC는 하나의 작은 fixed control로 제한했다. Timeline row, NOW panel, 반복 card에 확대 적용하지 않는다.

공식 demo와 현재 POC는 모두 투명한 layer에 SVG `filter: url(...)`와 `backdrop-filter`를 조합한다. 현재 밝은 Timeline DOM 위에서는 이 조합이 blur/transparency처럼 보일 뿐, 요구한 실제 backdrop pixel displacement를 보장하지 못한다.

이번 POC에는 지속 animation이나 pointer tracking을 사용하지 않는다. Acceptance Criteria를 만족하는 다른 renderer 또는 background composition을 도입하려면 별도 Human Approval이 필요하다.
