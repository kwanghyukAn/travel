import { describe, expect, it } from "vitest"

import { getRouteUxStatus } from "./route-ux-state"

describe("getRouteUxStatus", () => {
  it("uses only API-provided geometry to mark a route available", () => {
    expect(getRouteUxStatus([{ status: "available", polyline: { transportItemId: "transport-1", encodedPath: "encoded" } }])).toBe("available")
    expect(getRouteUxStatus([{ status: "unavailable" }])).toBe("unavailable")
    expect(getRouteUxStatus([{ status: "error" }])).toBe("error")
  })
})
