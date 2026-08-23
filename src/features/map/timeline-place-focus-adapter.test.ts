import { describe, expect, it } from "vitest"

import { nagoya2026Trip } from "@/data/trips/nagoya-2026"

import { getTimelinePlaceFocusTarget } from "./timeline-place-focus-adapter"

describe("getTimelinePlaceFocusTarget", () => {
  it("creates a coordinate-backed map target for a selected place-linked Timeline item", () => {
    expect(getTimelinePlaceFocusTarget(nagoya2026Trip, "day-5", "day-5-nagoya-station-shopping")).toEqual({
      placeId: "nagoya-station",
      position: { lat: 35.170915, lng: 136.8815369 },
    })
  })

  it("does not infer a map target for transport or coordinate-less places", () => {
    expect(getTimelinePlaceFocusTarget(nagoya2026Trip, "day-1", "day-1-chubu-to-nagoya")).toBeUndefined()
    expect(getTimelinePlaceFocusTarget(nagoya2026Trip, "day-2", "day-2-kamikochi-trekking")).toBeUndefined()
  })
})
