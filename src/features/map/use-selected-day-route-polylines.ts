import { useEffect, useMemo, useState } from "react"

import type { Trip, TripDayId } from "@/domain/trip"

import { getGoogleRouteResult } from "./google-routes-client"
import type { RoutePolyline } from "./route-model"
import { getRouteUxStatus, type RouteUxStatus } from "./route-ux-state"
import { getSelectedDayRouteRequests } from "./route-request-adapter"

export interface SelectedDayRoutePresentationState {
  status: RouteUxStatus
  polylines: RoutePolyline[]
}

export function useSelectedDayRoutePolylines(trip: Trip, selectedDayId: TripDayId): SelectedDayRoutePresentationState {
  const requests = useMemo(() => getSelectedDayRouteRequests(trip, selectedDayId), [selectedDayId, trip])
  const [resolvedRouteState, setResolvedRouteState] = useState<(SelectedDayRoutePresentationState & { selectedDayId: TripDayId }) | undefined>()

  useEffect(() => {
    const controller = new AbortController()

    if (requests.length === 0) {
      return () => controller.abort()
    }

    void Promise.all(requests.map((request) => getGoogleRouteResult(request, controller.signal)))
      .then((results) => {
        if (!controller.signal.aborted) {
          setResolvedRouteState({
            selectedDayId,
            status: getRouteUxStatus(results),
            polylines: results.flatMap((result) => result.status === "available" ? [result.polyline] : []),
          })
        }
      })
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          setResolvedRouteState({ selectedDayId, status: "error", polylines: [] })
        }
      })

    return () => controller.abort()
  }, [requests, selectedDayId])

  if (resolvedRouteState?.selectedDayId === selectedDayId) {
    return resolvedRouteState
  }

  return { status: requests.length > 0 ? "loading" : "unavailable", polylines: [] }
}
