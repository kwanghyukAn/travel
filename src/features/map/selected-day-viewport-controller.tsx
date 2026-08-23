import { useEffect, useMemo, useRef } from "react"

import { useMap } from "@vis.gl/react-google-maps"

import type { MapViewportBounds } from "./route-bounds-adapter"

const viewportPadding = { top: 28, right: 28, bottom: 116, left: 44 }

function boundsKey(bounds: MapViewportBounds | undefined) {
  return bounds ? [bounds.source, bounds.north, bounds.south, bounds.east, bounds.west].join(":") : undefined
}

export function SelectedDayViewportController({ bounds, selectedDayId }: { bounds: MapViewportBounds | undefined; selectedDayId: string }) {
  const map = useMap()
  const appliedViewportKey = useRef<string | undefined>(undefined)
  const userInteractionDay = useRef<string | undefined>(undefined)
  const applyingFitBounds = useRef(false)
  const viewportKey = useMemo(() => boundsKey(bounds), [bounds])

  useEffect(() => {
    userInteractionDay.current = undefined
  }, [selectedDayId])

  useEffect(() => {
    if (!map) {
      return
    }

    const markUserInteraction = () => {
      if (!applyingFitBounds.current) {
        userInteractionDay.current = selectedDayId
      }
    }
    const dragListener = map.addListener("dragstart", markUserInteraction)
    const zoomListener = map.addListener("zoom_changed", markUserInteraction)

    return () => {
      dragListener.remove()
      zoomListener.remove()
    }
  }, [map, selectedDayId])

  useEffect(() => {
    if (!map || !bounds || !viewportKey) {
      return
    }

    const nextKey = `${selectedDayId}:${viewportKey}`
    if (appliedViewportKey.current === nextKey) {
      return
    }
    if (userInteractionDay.current === selectedDayId) {
      return
    }

    // Google Maps animates fitBounds when its viewport changes. The effect is
    // keyed only by selected Day and source data, never by Timeline scroll or
    // a user's map drag/zoom events.
    applyingFitBounds.current = true
    const idleListener = map.addListener("idle", () => {
      applyingFitBounds.current = false
      idleListener.remove()
    })
    map.fitBounds({ east: bounds.east, north: bounds.north, south: bounds.south, west: bounds.west }, viewportPadding)
    appliedViewportKey.current = nextKey
  }, [bounds, map, selectedDayId, viewportKey])

  return null
}
