import { describe, expect, it } from "vitest"

import type { Trip } from "@/domain/trip"

import { getAttachmentViewModels, getAttachmentViewModelsForIds } from "./attachment-view-model"

const trip = {
  id: "attachment-test",
  name: "Attachment test",
  destinationName: "Test",
  timezone: "Asia/Tokyo",
  startDate: "2026-09-16",
  endDate: "2026-09-16",
  places: [],
  reservations: [],
  todos: [],
  attachments: [
    { id: "image", source: "project-asset", kind: "image", path: "/trips/test/photo.jpg", title: "여행 사진", mimeType: "image/jpeg" },
    { id: "pdf", source: "project-asset", kind: "pdf", path: "/trips/test/ticket.pdf", title: "티켓 PDF", mimeType: "application/pdf" },
    { id: "link", source: "external-link", kind: "external-link", url: "https://example.com/reservation", title: "예약 페이지" },
  ],
  days: [{
    id: "day-1",
    date: "2026-09-16",
    items: [{
      id: "item-1",
      kind: "place",
      title: "테스트 장소",
      placeId: "place-1",
      schedule: { kind: "date-only" },
      attachmentIds: ["image", "pdf", "link", "missing"],
    }],
  }],
} satisfies Trip

describe("getAttachmentViewModels", () => {
  it("converts registry-backed project assets and external links without inventing missing references", () => {
    expect(getAttachmentViewModels(trip, trip.days[0].items[0])).toEqual([
      { id: "image", title: "여행 사진", href: "/trips/test/photo.jpg", action: "preview-image" },
      { id: "pdf", title: "티켓 PDF", href: "/trips/test/ticket.pdf", action: "open-new-tab" },
      { id: "link", title: "예약 페이지", href: "https://example.com/reservation", action: "open-new-tab" },
    ])
  })

  it("can resolve reservation attachment IDs through the same view model", () => {
    expect(getAttachmentViewModelsForIds(trip, ["pdf"])).toEqual([
      { id: "pdf", title: "티켓 PDF", href: "/trips/test/ticket.pdf", action: "open-new-tab" },
    ])
  })
})
