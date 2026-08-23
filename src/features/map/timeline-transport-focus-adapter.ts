import type { ItineraryItemId, Trip, TripDayId } from "@/domain/trip"

export interface TimelineTransportFocusTarget {
  transportItemId: ItineraryItemId
}

/**
 * Converts a selected Timeline transport item into a provider-neutral route
 * focus target. It does not create or infer route geometry.
 */
export function getTimelineTransportFocusTarget(
  trip: Trip,
  selectedDayId: TripDayId,
  selectedItemId: ItineraryItemId | undefined,
): TimelineTransportFocusTarget | undefined {
  if (!selectedItemId) {
    return undefined
  }

  const selectedItem = trip.days.find((day) => day.id === selectedDayId)?.items.find((item) => item.id === selectedItemId)

  return selectedItem?.kind === "transport" ? { transportItemId: selectedItem.id } : undefined
}
