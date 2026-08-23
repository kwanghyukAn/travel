import { describe, expect, it } from "vitest"

import { nagoya2026Trip } from "@/data/trips/nagoya-2026"
import { getMapDayViewState } from "./map-day-view-state-adapter"

describe("getMapDayViewState", () => {
  it("changes marker and active route targets together for the selected Day", () => {
    const dayOne = getMapDayViewState(nagoya2026Trip, "day-1")
    const dayFive = getMapDayViewState(nagoya2026Trip, "day-5")

    expect(dayOne).toMatchObject({
      selectedDayId: "day-1",
      markers: [
        { id: "chubu-airport" },
        { id: "nagoya-station" },
        { id: "hirayu-onsen" },
      ],
      route: { activeTransportItemId: "day-1-chubu-to-nagoya" },
    })
    expect(dayOne?.route.targets.filter((target) => target.state === "selected")).toHaveLength(3)

    expect(dayFive).toMatchObject({
      selectedDayId: "day-5",
      markers: [
        { id: "nagoya-station" },
        { id: "chubu-airport" },
      ],
      route: { activeTransportItemId: "day-5-nagoya-to-chubu" },
    })
    expect(dayFive?.route.targets.filter((target) => target.state === "selected")).toEqual([
      { transportItemId: "day-5-nagoya-to-chubu", state: "selected" },
    ])
  })
})
