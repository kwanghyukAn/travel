import { describe, expect, it } from "vitest"

import type { Trip } from "@/domain/trip"

import { getReservationViewModel } from "./reservation-view-model"

const trip = {
  id: "reservation-test",
  name: "Reservation test",
  destinationName: "Test",
  timezone: "Asia/Tokyo",
  startDate: "2026-09-16",
  endDate: "2026-09-16",
  places: [],
  attachments: [],
  todos: [],
  reservations: [{
    id: "stay-1",
    status: "confirmed",
    providerName: "호텔 테스트",
    referenceNumber: "REF-001",
    notes: "체크인 전 확인",
    attachmentIds: ["confirmation"],
  }],
  days: [{
    id: "day-1",
    date: "2026-09-16",
    items: [{
      id: "stay-item",
      kind: "accommodation",
      title: "테스트 호텔 체크인",
      schedule: { kind: "date-only" },
      reservationId: "stay-1",
      accommodation: { name: "테스트 호텔", placeId: "hotel", checkIn: "2026-09-16", checkOut: "2026-09-17" },
    }],
  }],
} satisfies Trip

describe("getReservationViewModel", () => {
  it("converts a referenced reservation and retains its attachment references", () => {
    expect(getReservationViewModel(trip, trip.days[0].items[0])).toEqual({
      id: "stay-1",
      status: "confirmed",
      statusLabel: "예약 완료",
      providerName: "호텔 테스트",
      referenceNumber: "REF-001",
      notes: "체크인 전 확인",
      attachmentIds: ["confirmation"],
    })
  })

  it("does not create a reservation model when the Timeline item has no reservation", () => {
    expect(getReservationViewModel(trip, { id: "item", kind: "place", title: "장소", placeId: "place", schedule: { kind: "date-only" } })).toBeUndefined()
  })
})
