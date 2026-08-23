import { describe, expect, it } from "vitest"

import { nagoya2026Trip } from "@/data/trips/nagoya-2026"
import { getSelectedDayRouteRequests } from "./route-request-adapter"

describe("getSelectedDayRouteRequests", () => {
  it("creates TRANSIT requests only for selected-Day train or bus segments with both coordinates", () => {
    expect(getSelectedDayRouteRequests(nagoya2026Trip, "day-1")).toEqual([
      expect.objectContaining({ transportItemId: "day-1-chubu-to-nagoya", travelMode: "TRANSIT" }),
    ])
    expect(getSelectedDayRouteRequests(nagoya2026Trip, "day-2")).toEqual([
      expect.objectContaining({ transportItemId: "day-2-hirayu-to-kamikochi", travelMode: "TRANSIT" }),
      expect.objectContaining({ transportItemId: "day-2-kamikochi-to-hirayu", travelMode: "TRANSIT" }),
    ])
  })

  it("creates requests for selected-Day segments when both source-confirmed coordinates exist", () => {
    expect(getSelectedDayRouteRequests(nagoya2026Trip, "day-3")).toEqual([
      expect.objectContaining({ transportItemId: "day-3-hirayu-to-takayama", travelMode: "TRANSIT" }),
    ])
    expect(getSelectedDayRouteRequests(nagoya2026Trip, "day-4")).toEqual([
      expect.objectContaining({ transportItemId: "day-4-hida", travelMode: "TRANSIT" }),
    ])
  })

  it("omits a segment when its transport mode is not confirmed", () => {
    expect(getSelectedDayRouteRequests(nagoya2026Trip, "day-5")).toEqual([])
  })
})
