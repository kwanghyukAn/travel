import { useEffect } from "react"

import { useMap } from "@vis.gl/react-google-maps"

import type { TimelinePlaceFocusTarget } from "./timeline-place-focus-adapter"

/** Keeps Google Maps instance control inside the map feature, not Timeline UI. */
export function TimelinePlaceFocusController({ focusTarget }: { focusTarget: TimelinePlaceFocusTarget | undefined }) {
  const map = useMap()

  useEffect(() => {
    if (!map || !focusTarget) {
      return
    }

    map.panTo(focusTarget.position)
  }, [focusTarget, map])

  return null
}
