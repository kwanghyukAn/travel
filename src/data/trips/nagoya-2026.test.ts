import { describe, expect, it } from "vitest"
import { nagoya2026Trip } from "./nagoya-2026"

describe("nagoya2026Trip", () => {
  it("has the planned five days within the trip date range", () => {
    expect(nagoya2026Trip.startDate).toBe("2026-09-16")
    expect(nagoya2026Trip.endDate).toBe("2026-09-20")
    expect(nagoya2026Trip.days).toHaveLength(5)
    expect(nagoya2026Trip.days.map((day) => day.date)).toEqual([
      "2026-09-16",
      "2026-09-17",
      "2026-09-18",
      "2026-09-19",
      "2026-09-20",
    ])
  })

  it("keeps source-confirmed route endpoint coordinates and addresses", () => {
    expect(nagoya2026Trip.places.find((place) => place.id === "takayama-station")).toMatchObject({
      address: "일본 〒506-0053 岐阜県高山市 Showamachi, 1 Chome−22-2",
      coordinate: { latitude: 36.1410762, longitude: 137.2513645 },
    })
    expect(nagoya2026Trip.places.find((place) => place.id === "hirayu-onsen")?.address).toBe(
      "Alps Kaido Hirayu, 628 Okuhida Onsengo Hirayu, Takayama, Gifu 506-1433, 일본",
    )
  })

  it("keeps place, reservation, and attachment references valid", () => {
    const placeIds = new Set(nagoya2026Trip.places.map((place) => place.id))
    const reservationIds = new Set(nagoya2026Trip.reservations.map((reservation) => reservation.id))
    const attachmentIds = new Set(nagoya2026Trip.attachments.map((attachment) => attachment.id))

    for (const day of nagoya2026Trip.days) {
      for (const item of day.items) {
        if (item.reservationId) {
          expect(reservationIds.has(item.reservationId)).toBe(true)
        }

        for (const attachmentId of item.attachmentIds ?? []) {
          expect(attachmentIds.has(attachmentId)).toBe(true)
        }

        if (item.kind === "place" || item.kind === "activity" || item.kind === "meal" || item.kind === "free-time") {
          if (item.placeId) {
            expect(placeIds.has(item.placeId)).toBe(true)
          }
        }

        if (item.kind === "transport") {
          expect(placeIds.has(item.transport.fromPlaceId)).toBe(true)
          expect(placeIds.has(item.transport.toPlaceId)).toBe(true)
        }

        if (item.kind === "accommodation") {
          expect(placeIds.has(item.accommodation.placeId)).toBe(true)
        }
      }
    }

    for (const reservation of nagoya2026Trip.reservations) {
      for (const attachmentId of reservation.attachmentIds ?? []) {
        expect(attachmentIds.has(attachmentId)).toBe(true)
      }
    }
  })
})
