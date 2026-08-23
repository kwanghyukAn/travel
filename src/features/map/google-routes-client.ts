import type { RoutePolyline, RouteRequest } from "./route-model"
import { getRoutePolylineFromResponse, type GoogleRoutesResponse } from "./route-response-adapter"
import type { RouteFetchResult } from "./route-ux-state"

const computeRoutesUrl = "https://routes.googleapis.com/directions/v2:computeRoutes"
const responseFieldMask = "routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline"
const googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
const routeCache = new Map<string, RoutePolyline>()

function cacheKey(request: RouteRequest) {
  return [
    request.transportItemId,
    request.travelMode,
    request.origin.latitude,
    request.origin.longitude,
    request.destination.latitude,
    request.destination.longitude,
  ].join(":")
}

function googleRequestBody(request: RouteRequest) {
  return {
    origin: { location: { latLng: request.origin } },
    destination: { location: { latLng: request.destination } },
    travelMode: request.travelMode,
    ...(request.routingPreference ? { routingPreference: request.routingPreference } : {}),
  }
}

/**
 * Runtime Routes API boundary. Only successful results are cached; a failed
 * request remains retryable on the next selected-Day change.
 */
export async function getGoogleRouteResult(request: RouteRequest, signal?: AbortSignal): Promise<RouteFetchResult> {
  const key = cacheKey(request)
  const cached = routeCache.get(key)

  if (cached) {
    return { status: "available", polyline: cached }
  }

  if (!googleMapsApiKey) {
    return { status: "error" }
  }

  try {
    const response = await fetch(computeRoutesUrl, {
      method: "POST",
      signal,
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": googleMapsApiKey,
        "X-Goog-FieldMask": responseFieldMask,
      },
      body: JSON.stringify(googleRequestBody(request)),
    })

    if (!response.ok) {
      return { status: "error" }
    }

    const route = getRoutePolylineFromResponse(request, await response.json() as GoogleRoutesResponse)
    if (route) {
      routeCache.set(key, route)
      return { status: "available", polyline: route }
    }

    return { status: "unavailable" }
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error
    }

    return { status: "error" }
  }
}

/** Backwards-compatible polyline-only boundary for consumers without UX state. */
export async function getGoogleRoutePolyline(request: RouteRequest, signal?: AbortSignal): Promise<RoutePolyline | undefined> {
  const result = await getGoogleRouteResult(request, signal)
  return result.status === "available" ? result.polyline : undefined
}
