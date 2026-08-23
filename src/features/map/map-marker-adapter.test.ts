import { describe, expect, it } from "vitest"

import { nagoya2026Trip } from "@/data/trips/nagoya-2026"
import { getSelectedDayMarkerModels } from "./map-marker-adapter"

describe("getSelectedDayMarkerModels", () => {
  it("returns only coordinate-backed Places referenced by the selected Day", () => {
    expect(getSelectedDayMarkerModels(nagoya2026Trip, "day-1").map((marker) => marker.id)).toEqual(["chubu-airport", "nagoya-station", "hirayu-onsen"])
    expect(getSelectedDayMarkerModels(nagoya2026Trip, "day-2").map((marker) => marker.id)).toEqual(["hirayu-onsen", "kamikochi-bus-terminal"])
  })

  it("does not return markers from another Day", () => {
    const dayThreeMarkers = getSelectedDayMarkerModels(nagoya2026Trip, "day-3")

    expect(dayThreeMarkers).toEqual([
      expect.objectContaining({ id: "hirayu-onsen", state: "selected-day" }),
      expect.objectContaining({ id: "takayama-station", state: "selected-day" }),
    ])
    expect(dayThreeMarkers.map((marker) => marker.id)).not.toContain("nagoya-station")
  })
})
