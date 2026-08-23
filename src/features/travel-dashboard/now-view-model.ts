import type { ItineraryItem, ItineraryItemId, Place, Trip, TripDay } from "@/domain/trip"

export interface NowViewModel {
  status: "NOW" | "선택 장소" | "선택 이동" | "선택 일정"
  title: string
  context?: string
}

function placeName(places: Place[], placeId: string | undefined) {
  return places.find((place) => place.id === placeId)?.name
}

function itemContext(item: ItineraryItem, places: Place[]) {
  if (item.kind === "flight") {
    const departure = placeName(places, item.flight.departureAirport.placeId) ?? item.flight.departureAirport.name
    const arrival = placeName(places, item.flight.arrivalAirport.placeId) ?? item.flight.arrivalAirport.name
    return `${departure} → ${arrival}`
  }

  if (item.kind === "transport") {
    const from = placeName(places, item.transport.fromPlaceId)
    const to = placeName(places, item.transport.toPlaceId)
    return from && to ? `${from} → ${to}` : undefined
  }

  if (item.kind === "accommodation") {
    return placeName(places, item.accommodation.placeId)
  }

  return "placeId" in item ? placeName(places, item.placeId) : undefined
}

function selectedItemViewModel(item: ItineraryItem, places: Place[]): NowViewModel {
  if (item.kind === "transport") {
    return {
      status: "선택 이동",
      title: item.title,
      context: itemContext(item, places),
    }
  }

  if (item.kind === "accommodation" || ("placeId" in item && item.placeId)) {
    const place = itemContext(item, places)

    return {
      status: "선택 장소",
      title: place ?? item.title,
      context: place && place !== item.title ? item.title : undefined,
    }
  }

  return {
    status: "선택 일정",
    title: item.title,
    context: itemContext(item, places),
  }
}

/**
 * The compact NOW surface is a presentation model. During the selected-Day
 * testing phase it prioritizes an explicitly selected item. Without one, it
 * prioritizes that Day's first transport, then falls back to its first item.
 * It never adds UI-only fields to the domain model.
 */
export function getNowViewModel(
  trip: Trip,
  day: TripDay,
  selectedItemId?: ItineraryItemId,
): NowViewModel | undefined {
  const selectedItem = selectedItemId ? day.items.find((item) => item.id === selectedItemId) : undefined
  if (selectedItem) {
    return selectedItemViewModel(selectedItem, trip.places)
  }

  const item = day.items.find((candidate) => candidate.kind === "transport") ?? day.items[0]

  if (!item) {
    return undefined
  }

  const context = itemContext(item, trip.places)

  return {
    status: "NOW",
    title: item.title,
    context: context === item.title ? undefined : context,
  }
}
