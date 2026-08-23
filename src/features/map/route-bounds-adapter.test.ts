import { describe, expect, it } from "vitest"

import { getRouteViewportBounds } from "./route-bounds-adapter"

describe("getRouteViewportBounds", () => {
  it("prioritizes decoded route geometry over markers", () => {
    const bounds = getRouteViewportBounds([
      { transportItemId: "transport-1", encodedPath: "_p~iF~ps|U_ulLnnqC_mqNvxq`@" },
    ], [{
      id: "marker-1",
      name: "fallback marker",
      position: { lat: 0, lng: 0 },
      state: "selected-day",
    }])

    expect(bounds).toMatchObject({
      source: "route",
      south: 38.5,
      north: 43.252,
      west: -126.453,
      east: -120.2,
    })
  })

  it("uses marker bounds when there is no route geometry", () => {
    const bounds = getRouteViewportBounds([], [{
      id: "marker-1",
      name: "marker fallback",
      position: { lat: 35.1, lng: 136.2 },
      state: "selected-day",
    }])

    expect(bounds).toMatchObject({
      source: "markers",
      north: 35.106,
      south: 35.094,
      east: 136.206,
      west: 136.194,
    })
  })
})
