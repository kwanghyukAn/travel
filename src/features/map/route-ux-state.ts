import type { RoutePolyline } from "./route-model"

export type RouteUxStatus = "loading" | "available" | "unavailable" | "error"

export type RouteFetchResult =
  | { status: "available"; polyline: RoutePolyline }
  | { status: "unavailable" }
  | { status: "error" }

export function getRouteUxStatus(results: RouteFetchResult[]): RouteUxStatus {
  if (results.some((result) => result.status === "available")) {
    return "available"
  }

  if (results.some((result) => result.status === "error")) {
    return "error"
  }

  return "unavailable"
}

export const routeUxStatusLabel: Record<RouteUxStatus, string> = {
  loading: "경로 확인 중",
  available: "경로 표시",
  unavailable: "경로 정보 없음",
  error: "경로를 불러올 수 없음",
}
