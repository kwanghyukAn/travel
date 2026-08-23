import type { MapMarkerModel } from "./map-marker-adapter"
import type { RoutePolyline } from "./route-model"

export interface MapViewportBounds {
  north: number
  south: number
  east: number
  west: number
  source: "route" | "markers"
}

interface MapCoordinate {
  lat: number
  lng: number
}

function decodePolyline(encodedPath: string): MapCoordinate[] {
  const coordinates: MapCoordinate[] = []
  let index = 0
  let latitude = 0
  let longitude = 0

  while (index < encodedPath.length) {
    let result = 0
    let shift = 0
    let byte: number

    do {
      byte = encodedPath.charCodeAt(index++) - 63
      result |= (byte & 0x1f) << shift
      shift += 5
    } while (byte >= 0x20 && index <= encodedPath.length)

    latitude += result & 1 ? ~(result >> 1) : result >> 1
    result = 0
    shift = 0

    do {
      byte = encodedPath.charCodeAt(index++) - 63
      result |= (byte & 0x1f) << shift
      shift += 5
    } while (byte >= 0x20 && index <= encodedPath.length)

    longitude += result & 1 ? ~(result >> 1) : result >> 1
    coordinates.push({ lat: latitude / 1e5, lng: longitude / 1e5 })
  }

  return coordinates
}

function boundsFromCoordinates(coordinates: MapCoordinate[], source: MapViewportBounds["source"]): MapViewportBounds | undefined {
  if (coordinates.length === 0) {
    return undefined
  }

  let north = coordinates[0].lat
  let south = coordinates[0].lat
  let east = coordinates[0].lng
  let west = coordinates[0].lng

  for (const coordinate of coordinates.slice(1)) {
    north = Math.max(north, coordinate.lat)
    south = Math.min(south, coordinate.lat)
    east = Math.max(east, coordinate.lng)
    west = Math.min(west, coordinate.lng)
  }

  // A single marker must not make Google Maps zoom in to an unusable level.
  const minLatitudeSpan = 0.012
  const minLongitudeSpan = 0.012
  if (north - south < minLatitudeSpan) {
    const middle = (north + south) / 2
    north = middle + minLatitudeSpan / 2
    south = middle - minLatitudeSpan / 2
  }
  if (east - west < minLongitudeSpan) {
    const middle = (east + west) / 2
    east = middle + minLongitudeSpan / 2
    west = middle - minLongitudeSpan / 2
  }

  return { north, south, east, west, source }
}

/**
 * Uses actual route geometry when available and selected-Day marker coordinates
 * as a conservative fallback. It never creates a direct-line route.
 */
export function getRouteViewportBounds(polylines: RoutePolyline[], markers: MapMarkerModel[]): MapViewportBounds | undefined {
  const routeCoordinates = polylines.flatMap((polyline) => decodePolyline(polyline.encodedPath))
  const routeBounds = boundsFromCoordinates(routeCoordinates, "route")

  if (routeBounds) {
    return routeBounds
  }

  return boundsFromCoordinates(markers.map((marker) => marker.position), "markers")
}
