import { APIProvider, Map, Marker, Polyline } from "@vis.gl/react-google-maps"

import type { MapDayViewState } from "./map-day-view-state-adapter"
import type { RoutePolyline } from "./route-model"
import { getRouteViewportBounds } from "./route-bounds-adapter"
import { SelectedDayViewportController } from "./selected-day-viewport-controller"
import type { TimelinePlaceFocusTarget } from "./timeline-place-focus-adapter"
import { TimelinePlaceFocusController } from "./timeline-place-focus-controller"
import type { TimelineTransportFocusTarget } from "./timeline-transport-focus-adapter"
import { TimelineTransportFocusController } from "./timeline-transport-focus-controller"

// Day 1의 주부국제공항 → 나고야역 Google Maps 경로 링크에 포함된 공항 좌표다.
// Place.coordinate registry가 채워지면 이 임시 camera 값은 선택 Day의 장소 데이터로 교체한다.
const dayOneInitialCenter = { lat: 34.8573624, lng: 136.8107557 }
const dayOneInitialZoom = 10

const googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY

function markerIcon(state: "default" | "selected-day", focused: boolean) {
  const selected = state === "selected-day"
  const fill = focused ? "#115e59" : selected ? "#0f766e" : "#f8fffc"
  const stroke = focused ? "#fef3c7" : selected ? "#ecfdf5" : "#0f766e"
  const innerFill = focused ? "#fef3c7" : selected ? "#d1fae5" : "#0f766e"
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="34" height="42" viewBox="0 0 34 42"><path d="M17 1.5C8.8 1.5 2.2 8.1 2.2 16.3c0 11.1 14.8 23.8 14.8 23.8s14.8-12.7 14.8-23.8C31.8 8.1 25.2 1.5 17 1.5Z" fill="${fill}" stroke="${stroke}" stroke-width="${focused ? "3.2" : "2.4"}"/><circle cx="17" cy="16.3" r="5.1" fill="${innerFill}"/><circle cx="17" cy="16.3" r="2" fill="#fff"/></svg>`

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`
}

export function TravelMap({
  polylines,
  viewState,
  focusTarget,
  transportFocusTarget,
}: {
  polylines: RoutePolyline[]
  viewState: MapDayViewState
  focusTarget: TimelinePlaceFocusTarget | undefined
  transportFocusTarget: TimelineTransportFocusTarget | undefined
}) {
  const selectedRouteIds = new Set(viewState.route.targets.filter((target) => target.state === "selected").map((target) => target.transportItemId))
  const selectedPolylines = polylines.filter((polyline) => selectedRouteIds.has(polyline.transportItemId))
  const viewportBounds = getRouteViewportBounds(selectedPolylines, viewState.markers)
  const focusedPolyline = selectedPolylines.find((polyline) => polyline.transportItemId === transportFocusTarget?.transportItemId)
  const transportFocusBounds = getRouteViewportBounds(focusedPolyline ? [focusedPolyline] : [], [])

  if (!googleMapsApiKey) {
    return (
      <div className="grid h-full w-full place-items-center bg-[#bdd6ce] px-6 text-center text-xs font-medium text-teal-950/70" data-active-route-id={viewState.route.activeTransportItemId} data-focused-place-id={focusTarget?.placeId} data-focused-route-id={transportFocusTarget?.transportItemId} data-testid="map-api-key-state">
        Google Maps API key가 설정되면 여행 지도가 표시됩니다.
      </div>
    )
  }

  return (
    <APIProvider apiKey={googleMapsApiKey} language="ko" region="KR">
      <div className="h-full w-full" data-active-route-id={viewState.route.activeTransportItemId} data-focused-place-id={focusTarget?.placeId} data-focused-route-id={transportFocusTarget?.transportItemId} data-testid="map-route-state">
        <Map
          className="h-full w-full"
          defaultCenter={dayOneInitialCenter}
          defaultZoom={dayOneInitialZoom}
          disableDefaultUI
          gestureHandling="cooperative"
          mapTypeControl={false}
          streetViewControl={false}
          zoomControl={false}
        >
          <SelectedDayViewportController bounds={viewportBounds} selectedDayId={viewState.selectedDayId} />
          <TimelinePlaceFocusController focusTarget={focusTarget} />
          <TimelineTransportFocusController bounds={transportFocusBounds} focusTarget={transportFocusTarget} />
          {viewState.markers.map((marker) => {
            const focused = marker.id === focusTarget?.placeId

            return (
              <Marker
                icon={markerIcon(marker.state, focused)}
                key={marker.id}
                position={marker.position}
                title={marker.name}
                zIndex={focused ? 4 : marker.state === "selected-day" ? 3 : 2}
              />
            )
          })}
          {selectedPolylines.map((polyline) => {
            const focused = polyline.transportItemId === transportFocusTarget?.transportItemId

            return (
              <Polyline
                clickable={false}
                encodedPath={polyline.encodedPath}
                key={polyline.transportItemId}
                strokeColor="#0f766e"
                strokeOpacity={focused ? 0.95 : 0.55}
                strokeWeight={focused ? 6 : 4}
                zIndex={1}
              />
            )
          })}
        </Map>
      </div>
    </APIProvider>
  )
}
