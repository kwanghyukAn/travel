import type { ItineraryItemId, Trip, TripDayId } from "@/domain/trip"

import { getSelectedDayMarkerModels, type MapMarkerModel } from "./map-marker-adapter"

export interface MapRouteTarget {
  transportItemId: ItineraryItemId
  state: "selected" | "dim"
}

export interface SelectedDayRouteState {
  activeTransportItemId?: ItineraryItemId
  targets: MapRouteTarget[]
}

export interface MapDayViewState {
  selectedDayId: TripDayId
  markers: MapMarkerModel[]
  route: SelectedDayRouteState
}

/**
 * Converts selected-day domain data into map-only presentation state. The
 * route targets deliberately contain no Google API or polyline data yet.
 */
export function getMapDayViewState(trip: Trip, selectedDayId: TripDayId): MapDayViewState | undefined {
  const selectedDay = trip.days.find((day) => day.id === selectedDayId)

  if (!selectedDay) {
    return undefined
  }

  const selectedTransportItems = selectedDay.items.filter((item) => item.kind === "transport")

  return {
    selectedDayId,
    markers: getSelectedDayMarkerModels(trip, selectedDayId),
    route: {
      activeTransportItemId: selectedTransportItems[0]?.id,
      targets: trip.days.flatMap((day) =>
        day.items.flatMap((item) =>
          item.kind === "transport"
            ? [{ transportItemId: item.id, state: day.id === selectedDayId ? "selected" as const : "dim" as const }]
            : [],
        ),
      ),
    },
  }
}
