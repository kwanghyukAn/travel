import type { ItineraryItem, Reservation, Trip } from "@/domain/trip"

const kindLabel: Record<ItineraryItem["kind"], string> = {
  flight: "항공",
  transport: "이동",
  accommodation: "숙소",
  place: "장소",
  meal: "식사",
  activity: "활동",
  "free-time": "자유시간",
}

const reservationStatusLabel: Record<Reservation["status"], string> = {
  planned: "예약 예정",
  requested: "예약 요청",
  confirmed: "예약 완료",
  cancelled: "예약 취소",
}

export interface TimelineItemViewModel {
  id: string
  kind: ItineraryItem["kind"]
  kindLabel: string
  title: string
  scheduleLabel: string
  hasReservation: boolean
  reservationLabel?: string
  attachmentCount: number
  state: "default" | "selected" | "completed"
}

function scheduleLabel(item: ItineraryItem) {
  if (item.schedule.kind === "timed") {
    const start = item.schedule.startsAt.slice(11, 16)
    const end = item.schedule.endsAt?.slice(11, 16)
    return end ? `${start} – ${end}` : start
  }

  if (item.schedule.kind === "unscheduled") {
    return item.schedule.timeNote ?? "시간 미정"
  }

  return "하루 일정"
}

/** Converts an itinerary item into concise, presentation-only Timeline metadata. */
export function getTimelineItemViewModel(
  trip: Trip,
  item: ItineraryItem,
  state: TimelineItemViewModel["state"] = "default",
): TimelineItemViewModel {
  const reservation = item.reservationId
    ? trip.reservations.find((candidate) => candidate.id === item.reservationId)
    : undefined
  const attachmentIds = new Set(trip.attachments.map((attachment) => attachment.id))
  const attachmentCount = (item.attachmentIds ?? []).filter((id) => attachmentIds.has(id)).length

  return {
    id: item.id,
    kind: item.kind,
    kindLabel: kindLabel[item.kind],
    title: item.title,
    scheduleLabel: scheduleLabel(item),
    hasReservation: Boolean(reservation),
    reservationLabel: reservation ? reservationStatusLabel[reservation.status] : undefined,
    attachmentCount,
    state,
  }
}
