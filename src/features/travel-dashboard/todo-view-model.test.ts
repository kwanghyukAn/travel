import { describe, expect, it } from "vitest"

import { nagoya2026Trip } from "@/data/trips/nagoya-2026"

import { getTodoViewModels } from "./todo-view-model"

describe("getTodoViewModels", () => {
  it("keeps Todo completion and due date while resolving its related itinerary item", () => {
    expect(getTodoViewModels(nagoya2026Trip).find((todo) => todo.id === "shinano-reservation")).toEqual({
      id: "shinano-reservation",
      title: "JR 특급 시나노 (나고야 -> 마쓰모토) 지정석 예매",
      completed: false,
      dueDate: "2026-08-16",
      relatedItineraryItem: {
        id: "day-1-shinano",
        title: "JR 특급 시나노 탑승 | 나고야역 → 마쓰모토역",
      },
    })
  })
})
