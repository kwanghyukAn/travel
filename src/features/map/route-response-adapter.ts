import type { RoutePolyline, RouteRequest } from "./route-model"

export interface GoogleRoutesResponse {
  routes?: Array<{
    distanceMeters?: number
    duration?: string
    polyline?: {
      encodedPolyline?: string
    }
  }>
}

function durationSeconds(duration: string | undefined) {
  if (!duration) {
    return undefined
  }

  const seconds = Number.parseFloat(duration.replace(/s$/, ""))
  return Number.isFinite(seconds) ? seconds : undefined
}

/** Converts the minimal Google REST response into the provider-neutral map model. */
export function getRoutePolylineFromResponse(request: RouteRequest, response: GoogleRoutesResponse): RoutePolyline | undefined {
  const route = response.routes?.[0]
  const encodedPath = route?.polyline?.encodedPolyline

  if (!encodedPath) {
    return undefined
  }

  return {
    transportItemId: request.transportItemId,
    encodedPath,
    distanceMeters: route.distanceMeters,
    durationSeconds: durationSeconds(route.duration),
  }
}
