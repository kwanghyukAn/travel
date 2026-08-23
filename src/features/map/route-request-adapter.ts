import type { TransportItem, Trip, TripDayId } from "@/domain/trip"

import type { RouteRequest, RouteTravelMode } from "./route-model"

function routeTravelMode(item: TransportItem): RouteTravelMode | undefined {
  switch (item.transport.mode) {
    case "walk":
      return "WALK"
    case "car":
    case "taxi":
      return "DRIVE"
    case "train":
    case "bus":
      return "TRANSIT"
    default:
      return undefined
  }
}

function routeRequestForTransport(trip: Trip, item: TransportItem): RouteRequest | undefined {
  const travelMode = routeTravelMode(item)
  const origin = trip.places.find((place) => place.id === item.transport.fromPlaceId)?.coordinate
  const destination = trip.places.find((place) => place.id === item.transport.toPlaceId)?.coordinate

  if (!travelMode || !origin || !destination) {
    return undefined
  }

  return {
    transportItemId: item.id,
    origin,
    destination,
    travelMode,
    ...(travelMode === "DRIVE" ? { routingPreference: "TRAFFIC_UNAWARE" as const } : {}),
  }
}

/** Returns only route requests that can be made without inferring missing data. */
export function getSelectedDayRouteRequests(trip: Trip, selectedDayId: TripDayId): RouteRequest[] {
  const selectedDay = trip.days.find((day) => day.id === selectedDayId)

  if (!selectedDay) {
    return []
  }

  return selectedDay.items.flatMap((item) => item.kind === "transport" ? [routeRequestForTransport(trip, item)].filter((request): request is RouteRequest => Boolean(request)) : [])
}
