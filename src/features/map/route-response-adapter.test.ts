import { describe, expect, it } from "vitest"

import type { RouteRequest } from "./route-model"
import { getRoutePolylineFromResponse } from "./route-response-adapter"

const request: RouteRequest = {
  transportItemId: "transport-1",
  origin: { latitude: 35, longitude: 136 },
  destination: { latitude: 36, longitude: 137 },
  travelMode: "TRANSIT",
}

describe("getRoutePolylineFromResponse", () => {
  it("keeps Google response fields out of the map polyline model", () => {
    expect(getRoutePolylineFromResponse(request, {
      routes: [{ duration: "1512.5s", distanceMeters: 12400, polyline: { encodedPolyline: "encoded-route" } }],
    })).toEqual({
      transportItemId: "transport-1",
      encodedPath: "encoded-route",
      durationSeconds: 1512.5,
      distanceMeters: 12400,
    })
  })

  it("hides a route when the API response has no encoded polyline", () => {
    expect(getRoutePolylineFromResponse(request, { routes: [{ duration: "120s" }] })).toBeUndefined()
  })
})
