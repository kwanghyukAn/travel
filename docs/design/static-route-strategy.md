# Static Route Strategy

## 목적

이 문서는 정적 Travel Dashboard에서 지도 경로를 안정적으로 표시하기 위한 전략을 검토한다. 특히 Google Routes API의 `TRANSIT` 요청이 실제 여행 구간에서 `routes: []`를 반환할 수 있다는 확인 결과를 전제로 한다.

이 문서는 구현 계획이 아니라 전략 비교 문서다. Domain Model, Routes API adapter, 지도 UI, API key, dependency는 변경하지 않는다.

## 1. 현재 문제

### Transit route의 불확실성

현재 Day 1의 `주부국제공항 → 나고야역` 구간에서 다음을 확인했다.

- 동일한 origin/destination coordinate의 `DRIVE` 요청은 HTTP 200과 encoded polyline을 정상 반환한다.
- 동일 구간의 `TRANSIT` 요청은 HTTP 200이지만 `routes`가 비어 있다.
- `departureTime`을 생략한 요청, 실제 항공 도착 이후의 임시 출발 시각을 포함한 요청, 가까운 미래의 평일 시각을 포함한 요청 모두 빈 결과였다.

따라서 현 문제는 API key 제한, request 전송 실패, response adapter, polyline renderer 문제가 아니다. 특정 Transit 구간에 대해 Google Routes API가 route를 제공하지 않을 수 있다는 외부 데이터 가용성 문제다.

Google Routes API에서 `departureTime`은 선택 사항이고, 생략하면 요청 시각이 기본값이다. `routingPreference`는 `DRIVE`와 `TWO_WHEELER`에만 허용되므로 Transit 결과를 얻기 위해 Transit request에 임의로 추가하지 않는다. Transit 결과는 지역, 교통 사업자, origin/destination, 해당 시각의 데이터 가용성에 영향을 받을 수 있다. [Google `computeRoutes` 참조](https://developers.google.com/maps/documentation/routes/reference/rest/v2/TopLevel/computeRoutes)

### 정적 여행 앱의 특성

이 앱은 Backend와 Database가 없는 정적 여행 Dashboard다. 한 Trip의 같은 Day와 Transport는 여행 중 반복해서 확인될 가능성이 높다. 따라서 네트워크 연결, API quota, 비용, 외부 교통 데이터 가용성이 지도 경험에 직접 영향을 준다.

다만 반복 표시 필요성만으로 Google Routes 결과를 영구 정적 asset으로 저장할 수 있는 것은 아니다. Google의 Routes API 정책은 Directions 및 Routes 결과의 caching/storage를 제한하며, 제한적으로 허용되는 성능 목적 저장도 임시적이고 최대 30일이다. Routes 결과를 지도에 표시할 때는 Google Map과 attribution 요구사항도 따른다. [Routes API 정책 및 attribution](https://developers.google.com/maps/documentation/routes/policies), [Google Maps Platform 약관의 caching 제한](https://developers.google.com/maps/terms-20180207)

## 2. 전략 비교

### A. Runtime Routes API only

선택 Day의 route 대상 `Transport`를 runtime에 Google Routes API로 요청하고, 응답이 있을 때만 `RoutePolyline`을 렌더링한다.

```text
선택 Day
  ↓
Transport → Route Request Adapter
  ↓
Google Routes API (runtime)
  ↓
Route Response Adapter
  ↓
응답이 있을 때만 Polyline 표시
```

| 항목 | 평가 |
| --- | --- |
| 안정성 | 네트워크, quota, API key, 외부 route 데이터에 의존한다. `TRANSIT`는 빈 결과 가능성을 반드시 처리해야 한다. |
| 비용 | 선택 Day 변경 시 호출 비용이 발생할 수 있다. 동일 구간의 session cache는 검토할 수 있다. |
| 정적 앱 적합성 | 구현은 단순하지만 여행 중 offline/불안정 네트워크에 약하다. |
| 유지보수 | request/response adapter와 오류 fallback을 유지해야 한다. |
| 정책 적합성 | Google 결과를 장기 정적으로 저장하지 않으므로 가장 명확하다. |
| Transit 문제 대응 | 결과가 없으면 polyline을 숨기며, Timeline과 Marker는 그대로 유지한다. |

**장점:** 현재 구현 구조와 가장 잘 맞고, Google 결과를 장기 보관하지 않는다.

**단점:** 현재 확인된 Transit 빈 결과를 해결하지 못한다. 여행 중 API 호출 비용과 외부 가용성도 남는다.

### B. Build-time route 생성

개발 또는 build 단계에서 Google Routes API를 호출하고 결과를 build output 또는 프로젝트 data로 생성한 뒤 앱은 정적 결과를 읽는다.

```text
개발/build 환경
  ↓
Google Routes API
  ↓
생성된 RoutePolyline data
  ↓
정적 배포물
```

| 항목 | 평가 |
| --- | --- |
| 안정성 | 배포 후 runtime 호출과 네트워크 의존을 줄인다. 다만 생성 시 빈 Transit 결과는 그대로 남는다. |
| 비용 | build 시점에 비용이 발생한다. 계획 수정 또는 재배포 때 재생성이 필요하다. |
| 정적 앱 적합성 | 기술적으로는 잘 맞지만 생성 절차, secret 관리, 결과 갱신 책임이 생긴다. |
| 유지보수 | 생성 script, 유효성 검사, 재생성 규칙을 추가로 유지해야 한다. |
| 정책 적합성 | **Google Routes 결과를 장기 build output으로 저장하는 방식은 허용된 임시 caching 범위를 넘을 수 있으므로 채택하지 않는다.** |
| Transit 문제 대응 | route가 없는 구간을 자동으로 해결하지 못한다. |

**판정:** Google Routes API 결과를 source로 하는 build-time 정적 생성은 현재 Google 정책 제약 때문에 권장하지 않는다. 별도 계약 또는 Google의 명시적 허용을 확인하지 않은 상태에서 구현하지 않는다.

### C. 수동 static encoded polyline 저장

사람이 경로를 확인해 `encodedPath` 또는 좌표 배열을 TypeScript/JSON에 직접 넣고, runtime API 호출 없이 지도에 렌더링한다.

| 항목 | 평가 |
| --- | --- |
| 안정성 | 앱 실행 중 네트워크/API 호출이 필요 없어 가장 예측 가능하다. |
| 비용 | runtime API 비용이 없다. 경로 취득·검증에 드는 운영 비용은 별도다. |
| 정적 앱 적합성 | 데이터 파일 하나로 관리 가능해 기술적으로 단순하다. |
| 유지보수 | 일정·교통편 변경 시 사람이 route shape와 출처를 함께 갱신해야 한다. 오래된 경로를 그대로 보일 위험이 있다. |
| 정책 적합성 | **Google Routes API에서 받은 polyline을 영구 저장·commit하는 용도로 사용하면 안 된다.** |
| 데이터 정확성 | 사람이 임의로 그린 경로는 실제 철도·버스 노선처럼 오해될 수 있다. |

수동 static data를 검토할 수 있는 경우는 Google 결과를 복사한 것이 아니라, 재사용·배포 권한이 명확한 독립 데이터 출처와 정확성 검증 절차가 있는 경우뿐이다. 이 경우에도 새로운 외부 데이터 source, 라이선스, 데이터 갱신 책임은 Human Approval이 필요하다.

**판정:** 현재 MVP에서는 채택하지 않는다. 정확한 경로를 추측하거나 손으로 그리지 않는다.

### D. Hybrid fallback

기본은 runtime Routes API를 사용하되, 결과가 없을 때 정해진 fallback을 적용한다. fallback은 Google API 결과를 영구 저장하는 방식과 구분해야 한다.

```text
Runtime Routes API
  ├─ route 있음 → Google Map 위에 Polyline 표시
  └─ route 없음 / API 실패
       ├─ Timeline, Marker, NOW는 정상 유지
       └─ Polyline은 숨김
```

| 항목 | 평가 |
| --- | --- |
| 안정성 | route가 없어도 핵심 여행 정보가 유지된다. |
| 비용 | runtime 호출 비용은 남지만, 실패를 위한 별도 route provider는 추가하지 않는다. |
| 정적 앱 적합성 | 기존 Domain과 Map layer 경계를 유지하며 Backend가 필요 없다. |
| 유지보수 | fallback 규칙이 명확하면 복잡도가 낮다. |
| 정책 적합성 | Google route 결과를 장기 저장하지 않으며 Google Map 위에서만 표시한다. |
| Transit 문제 대응 | `routes: []`를 정상 상태로 취급해 UI 오류나 가짜 경로를 만들지 않는다. |

Hybrid의 fallback은 다음을 포함하지 않는다.

- `TRANSIT`이 비었다고 `DRIVE` route를 대체 표시하는 것
- 두 Place를 직선으로 연결해 실제 경로처럼 보이게 하는 것
- Google 응답의 encoded polyline을 source repository 또는 public asset에 영구 저장하는 것
- 임의의 출발 시각을 Domain data에 저장하는 것

**장점:** 정적 앱에 필요한 실패 내성을 확보하면서 데이터 원칙과 Google 정책을 지킨다.

**단점:** 특정 Transit 구간에서는 지도 위 경로가 표시되지 않는다.

## 3. 권장안

### 권장: D. Runtime Routes API + 명시적 graceful fallback

현재 MVP에는 **runtime Routes API를 유지하고, route가 없는 경우 polyline을 표시하지 않는 Hybrid fallback**을 권장한다.

이 권장안은 다음을 우선한다.

1. 실제 교통수단과 다른 `DRIVE` polyline을 표시하지 않는다.
2. Google route 데이터를 정적 프로젝트 파일에 영구 저장하지 않는다.
3. API가 반환한 route만 Google Map 위에 그린다.
4. route 실패가 Timeline, Marker, NOW, Day Navigation을 막지 않게 한다.
5. `routes: []`는 오류 banner를 강제하지 않는 정상 fallback 상태로 처리한다.

이 방식은 모든 지도 이동선을 보장하지는 않지만, 가짜 또는 부정확한 spatial 정보보다 실제 일정의 가독성을 우선한다. 여행 중 사용자는 Timeline의 출발·도착 정보와 기존 `googleMapsUrl`을 통해 외부 길찾기를 열 수 있으며, 앱은 route가 확인된 구간만 지도에 보조적으로 표시한다.

### 선택적 session cache

같은 화면 세션에서 같은 `transportItemId`를 중복 요청하지 않기 위한 메모리 cache는 향후 검토할 수 있다. 이는 앱을 닫거나 새로고침하면 사라지는 presentation cache여야 하며, Google 결과를 source file, localStorage, public asset, Database에 보관하는 전략과 다르다.

session cache 도입 자체는 아직 이 문서에서 결정하거나 구현하지 않는다.

## 4. Human Decision

다음은 구현 또는 정책 변경 전에 사람의 결정이 필요하다.

| 결정 | 선택지 | 권장 |
| --- | --- | --- |
| Transit route가 없을 때 UX | polyline 숨김 / 실제 교통수단과 다른 대체 경로 표시 | **숨김** |
| 정적 경로 데이터 | 사용하지 않음 / 권리가 확인된 독립 데이터 source 사용 | 현재는 **사용하지 않음** |
| 외부 route provider 추가 | 추가하지 않음 / 후보 조사 후 승인 | 현재는 추가하지 않음 |
| runtime 비용 정책 | 요청 유지 / session cache 도입 / API 호출 제거 | runtime 요청 유지, cache는 별도 검토 |
| route 미표시 안내 | 안내 없음 / 작은 상태 안내 | 기본은 안내 없음. 실제 기기 UX 검토 후 결정 |

Google Routes 결과를 장기 저장하는 build-time/static 전략을 승인하려면, 먼저 현재 Google 계약과 정책에서 해당 사용이 명시적으로 허용되는지 법무 또는 계정 권한 기준으로 확인해야 한다.

## 5. 범위 밖

이 문서는 다음을 구현하지 않는다.

- Route request/response adapter 변경
- Transit request payload 변경
- polyline renderer 또는 Map UI 변경
- static polyline data 파일 생성
- 신규 지도 provider, Backend, Database, Authentication 도입
- API key, billing, quota, referrer 설정 변경
- 실제 교통시간, live ETA, current location
