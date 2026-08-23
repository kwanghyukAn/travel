# ADR-003: Google Maps Stack

## Status

Accepted

## 승인된 기술

- Google Maps JavaScript API
- Google Routes API Essentials
- @vis.gl/react-google-maps

## 현재 승인하지 않은 API

- Routes Pro / TRAFFIC_AWARE
- Places API
- Geocoding API
- Navigation SDK
- Roads API

## 지도 역할

Maps JavaScript API는 다음 기능에 사용한다.

- 실제 지도 렌더링
- 장소 Marker
- 여행 경로 표시
- Day별 경로 강조
- 선택 날짜에 맞는 viewport 조정

## Routes 역할

Routes Essentials는 다음에 사용한다.

- 장소 간 경로 계산
- 예상 거리
- 기본 예상 이동시간
- polyline 정보

실시간 교통 정보는 MVP 첫 단계에서 사용하지 않는다.

## 비용 정책

유료 API를 사용하므로 Google Cloud Billing이 필요하다.

개발 및 개인 여행 사용량을 고려하여
무료 사용량 범위 내 운영을 목표로 한다.

Google Cloud에서 quota를 설정하여
의도하지 않은 과금 위험을 줄인다.

## API Key 정책

API Key를 소스 코드에 직접 하드코딩하지 않는다.

Vite 환경변수를 사용한다.

예:

VITE_GOOGLE_MAPS_API_KEY

실제 `.env`는 git에 commit하지 않는다.

`.env.example`만 저장소에 포함한다.

Google Cloud Console에서 API Key에
HTTP referrer 제한과 API 제한을 설정한다.

## Human Gate

다음 API 추가 전에는 다시 Human Approval이 필요하다.

- Routes Pro
- TRAFFIC_AWARE
- Places
- Geocoding
- 새로운 Google Maps SKU
