import { useEffect } from "react"

import { useMap } from "@vis.gl/react-google-maps"

import type { MapViewportBounds } from "./route-bounds-adapter"
import type { TimelineTransportFocusTarget } from "./timeline-transport-focus-adapter"

const transportFocusViewportPadding = { top: 28, right: 28, bottom: 116, left: 44 }

/** Controls the map only when an API-provided route geometry is available. */
export function TimelineTransportFocusController({
  focusTarget,
  bounds,
}: {
  focusTarget: TimelineTransportFocusTarget | undefined
  bounds: MapViewportBounds | undefined
}) {
  const map = useMap()

  useEffect(() => {
    if (!map || !focusTarget || !bounds || bounds.source !== "route") {
      return
    }

    map.fitBounds(
      { east: bounds.east, north: bounds.north, south: bounds.south, west: bounds.west },
      transportFocusViewportPadding,
    )
  }, [bounds, focusTarget, map])

  return null
}
