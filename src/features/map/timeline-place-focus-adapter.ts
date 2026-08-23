import type { ItineraryItem, ItineraryItemId, PlaceId, Trip, TripDayId } from "@/domain/trip"

export interface TimelinePlaceFocusTarget {
  placeId: PlaceId
  position: {
    lat: number
    lng: number
  }
}

function getPlaceId(item: ItineraryItem): PlaceId | undefined {
  if (item.kind === "transport" || item.kind === "flight") {
    return undefined
  }

  if (item.kind === "accommodation") {
    return item.accommodation.placeId
  }

  return item.placeId
}

/**
 * Converts a selected, place-linked Timeline item into a map-only focus target.
 * Transport and coordinate-less items deliberately do not create a target.
 */
export function getTimelinePlaceFocusTarget(
  trip: Trip,
  selectedDayId: TripDayId,
  selectedItemId: ItineraryItemId | undefined,
): TimelinePlaceFocusTarget | undefined {
  if (!selectedItemId) {
    return undefined
  }

  const item = trip.days.find((day) => day.id === selectedDayId)?.items.find((candidate) => candidate.id === selectedItemId)
  if (!item) {
    return undefined
  }

  const placeId = getPlaceId(item)
  const place = placeId ? trip.places.find((candidate) => candidate.id === placeId) : undefined

  if (!place?.coordinate) {
    return undefined
  }

  return {
    placeId: place.id,
    position: {
      lat: place.coordinate.latitude,
      lng: place.coordinate.longitude,
    },
  }
}
