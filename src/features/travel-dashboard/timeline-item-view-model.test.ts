import { describe, expect, it } from "vitest"

import type { Trip } from "@/domain/trip"
import { getTimelineItemViewModel } from "./timeline-item-view-model"

const trip: Trip = {
  id: "trip-1",
  name: "테스트 여행",
  destinationName: "테스트",
  timezone: "Asia/Tokyo",
  startDate: "2026-09-16",
  endDate: "2026-09-16",
  places: [],
  reservations: [{ id: "reservation-1", status: "confirmed" }],
  attachments: [{ id: "document-1", source: "project-asset", kind: "pdf", path: "/trips/test/document.pdf", title: "예약 확인서" }],
  todos: [],
  days: [],
}

describe("getTimelineItemViewModel", () => {
  it("exposes concise kind, schedule, reservation, and attachment metadata", () => {
    expect(getTimelineItemViewModel(trip, {
      id: "transport-1",
      kind: "transport",
      title: "공항 → 역",
      schedule: { kind: "timed", startsAt: "2026-09-16T10:30:00+09:00" },
      reservationId: "reservation-1",
      attachmentIds: ["document-1", "missing-document"],
      transport: { fromPlaceId: "airport", toPlaceId: "station" },
    })).toEqual({
      id: "transport-1",
      kind: "transport",
      kindLabel: "이동",
      title: "공항 → 역",
      scheduleLabel: "10:30",
      hasReservation: true,
      reservationLabel: "예약 완료",
      attachmentCount: 1,
      state: "default",
    })
  })
})
