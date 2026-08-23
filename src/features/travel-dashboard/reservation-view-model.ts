import type { AttachmentId, ItineraryItem, Reservation, Trip } from "@/domain/trip"

export interface ReservationViewModel {
  id: string
  status: Reservation["status"]
  statusLabel: string
  providerName?: string
  referenceNumber?: string
  notes?: string
  attachmentIds: AttachmentId[]
}

const statusLabel: Record<Reservation["status"], string> = {
  planned: "예약 예정",
  requested: "예약 요청",
  confirmed: "예약 완료",
  cancelled: "예약 취소",
}

/** Resolves an item reservation from the Trip registry without changing domain data. */
export function getReservationViewModel(trip: Trip, item: ItineraryItem): ReservationViewModel | undefined {
  const reservation = item.reservationId ? trip.reservations.find((candidate) => candidate.id === item.reservationId) : undefined

  if (!reservation) {
    return undefined
  }

  return {
    id: reservation.id,
    status: reservation.status,
    statusLabel: statusLabel[reservation.status],
    providerName: reservation.providerName,
    referenceNumber: reservation.referenceNumber,
    notes: reservation.notes,
    attachmentIds: reservation.attachmentIds ?? [],
  }
}
