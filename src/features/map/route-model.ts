import type { ItineraryItemId } from "@/domain/trip"

export type RouteTravelMode = "WALK" | "DRIVE" | "TRANSIT"

export interface RouteWaypoint {
  latitude: number
  longitude: number
}

export interface RouteRequest {
  transportItemId: ItineraryItemId
  origin: RouteWaypoint
  destination: RouteWaypoint
  travelMode: RouteTravelMode
  routingPreference?: "TRAFFIC_UNAWARE"
}

export interface RoutePolyline {
  transportItemId: ItineraryItemId
  encodedPath: string
  distanceMeters?: number
  durationSeconds?: number
}
