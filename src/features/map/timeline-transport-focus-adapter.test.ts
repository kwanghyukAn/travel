import { describe, expect, it } from "vitest"

import { nagoya2026Trip } from "@/data/trips/nagoya-2026"

import { getTimelineTransportFocusTarget } from "./timeline-transport-focus-adapter"

describe("getTimelineTransportFocusTarget", () => {
  it("creates a focus target for a selected Transport item in the selected Day", () => {
    expect(getTimelineTransportFocusTarget(nagoya2026Trip, "day-1", "day-1-chubu-to-nagoya")).toEqual({
      transportItemId: "day-1-chubu-to-nagoya",
    })
  })

  it("does not create a route target for place-linked or another Day's items", () => {
    expect(getTimelineTransportFocusTarget(nagoya2026Trip, "day-5", "day-5-nagoya-station-shopping")).toBeUndefined()
    expect(getTimelineTransportFocusTarget(nagoya2026Trip, "day-2", "day-1-chubu-to-nagoya")).toBeUndefined()
  })
})
