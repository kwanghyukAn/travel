import { describe, expect, it } from "vitest"

import { nagoya2026Trip } from "@/data/trips/nagoya-2026"
import { getNowViewModel } from "./now-view-model"

describe("getNowViewModel", () => {
  it("prioritizes the selected day's first transport for compact NOW content", () => {
    const model = getNowViewModel(nagoya2026Trip, nagoya2026Trip.days[0])

    expect(model).toEqual({
      status: "NOW",
      title: "주부국제공항 → 나고야역",
      context: "나고야(중부국제공항 NGO) → 나고야역",
    })
  })

  it("changes the NOW content when the selected Day changes", () => {
    expect(getNowViewModel(nagoya2026Trip, nagoya2026Trip.days[1])).toMatchObject({
      title: "히라유 온천 → 가미코치 버스터미널",
      context: undefined,
    })
    expect(getNowViewModel(nagoya2026Trip, nagoya2026Trip.days[2])?.title).toBe("히라유 온천 → 다카야마")
  })

  it("uses a selected place-linked Timeline item before the Day default", () => {
    expect(getNowViewModel(nagoya2026Trip, nagoya2026Trip.days[4], "day-5-nagoya-station-shopping")).toEqual({
      status: "선택 장소",
      title: "나고야역",
      context: "나고야역 쇼핑",
    })
  })

  it("uses a selected Transport item without adding ETA data", () => {
    expect(getNowViewModel(nagoya2026Trip, nagoya2026Trip.days[0], "day-1-chubu-to-nagoya")).toEqual({
      status: "선택 이동",
      title: "주부국제공항 → 나고야역",
      context: "나고야(중부국제공항 NGO) → 나고야역",
    })
  })
})
