import type { ItineraryItem, PlaceId, Trip } from "@/domain/trip"

export interface MapMarkerModel {
  id: PlaceId
  name: string
  position: {
    lat: number
    lng: number
  }
  state: "default" | "selected-day"
}

function itineraryPlaceIds(item: ItineraryItem): PlaceId[] {
  if (item.kind === "flight") {
    return [item.flight.departureAirport.placeId, item.flight.arrivalAirport.placeId].filter((placeId): placeId is PlaceId => Boolean(placeId))
  }

  if (item.kind === "accommodation") {
    return [item.accommodation.placeId]
  }

  if (item.kind === "transport") {
    return [item.transport.fromPlaceId, item.transport.toPlaceId]
  }

  return item.placeId ? [item.placeId] : []
}

export function getSelectedDayMarkerModels(trip: Trip, dayId: string): MapMarkerModel[] {
  const day = trip.days.find((candidate) => candidate.id === dayId)
  if (!day) return []

  const placesById = new Map(trip.places.map((place) => [place.id, place]))
  const uniquePlaceIds = [...new Set(day.items.flatMap(itineraryPlaceIds))]

  return uniquePlaceIds.flatMap((placeId) => {
    const place = placesById.get(placeId)
    if (!place?.coordinate) return []

    return [{
      id: place.id,
      name: place.name,
      position: {
        lat: place.coordinate.latitude,
        lng: place.coordinate.longitude,
      },
      state: "selected-day" as const,
    }]
  })
}
