import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";

vi.mock("@/features/map/use-selected-day-route-polylines", () => ({
  useSelectedDayRoutePolylines: () => ({ status: "unavailable", polylines: [] }),
}));

afterEach(cleanup);

function getMapPresentationState() {
  return screen.queryByTestId("map-route-state") ?? screen.getByTestId("map-api-key-state");
}

describe("App", () => {
  it("renders the approved Native-like Mobile design foundation with actual trip data", () => {
    const { container } = render(<App />);

    expect(screen.getByRole("heading", { name: "나고야 여행" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "주부국제공항 → 나고야역" })).toBeInTheDocument();
    expect(screen.getByTestId("map-foundation")).toBeInTheDocument();
    expect(screen.queryByTestId("map-placeholder")).not.toBeInTheDocument();
    expect(screen.queryByTestId("map") ?? screen.queryByTestId("map-api-key-state")).toBeInTheDocument();
    expect(screen.getByTestId("glass-now-panel")).toBeInTheDocument();
    expect(screen.getByText("NOW")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "보기" })).not.toBeInTheDocument();
    expect(screen.getByTestId("scrollable-trip-content")).toHaveClass("floating-day-navigation-content-clearance");
    expect(screen.getByTestId("bottom-day-navigation")).toBeInTheDocument();
    expect(container.querySelector(".glass-floating-navigation")).toBeInTheDocument();
    expect(screen.getByTestId("glass-day-navigation")).toBeInTheDocument();
    expect(screen.getByTestId("route-ux-status")).toHaveTextContent("경로 정보 없음");
    expect(screen.getAllByRole("tab")).toHaveLength(5);
    expect(screen.queryByText("Travel Wallet")).not.toBeInTheDocument();
    expect(screen.queryByText("아직 등록된 여행 문서가 없습니다.")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "D Map Glass Hybrid" })).not.toBeInTheDocument();
  });

  it("changes the day timeline using actual Trip data", async () => {
    render(<App />);

    fireEvent.click(screen.getByRole("tab", { name: "Day 2, 9.17" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Day 2 · 9.17" })).toBeInTheDocument());
    await waitFor(() => expect(screen.getByText("가미코치 전일 느긋한 트레킹")).toBeInTheDocument());
    expect(within(screen.getByTestId("glass-now-panel")).getByRole("heading", { name: "히라유 온천 → 가미코치 버스터미널" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Day 5, 9.20" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Day 5 · 9.20" })).toBeInTheDocument());
    expect(within(screen.getByTestId("glass-now-panel")).getByRole("heading", { name: "주부 공항 이동" })).toBeInTheDocument();
  });

  it("has a single bottom navigation rather than duplicate day selectors", () => {
    render(<App />);

    expect(screen.getAllByRole("tablist")).toHaveLength(1);
    expect(screen.getByRole("navigation", { name: "하단 탐색" })).toBeInTheDocument();
  });

  it("selects a timeline item and clears that selection when the day changes", () => {
    render(<App />);

    const selectedItem = screen.getByRole("button", { name: /주부국제공항 → 나고야역/ });
    expect(selectedItem).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(selectedItem);
    expect(selectedItem).toHaveAttribute("aria-pressed", "true");
    expect(selectedItem).toHaveAttribute("data-state", "selected");

    fireEvent.click(screen.getByRole("tab", { name: "Day 2, 9.17" }));
    expect(screen.getByRole("button", { name: /히라유 온천 → 가미코치 버스터미널/ })).toHaveAttribute("aria-pressed", "false");
  });

  it("forwards a coordinate-backed selected place to the Map presentation state", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("tab", { name: "Day 5, 9.20" }));
    fireEvent.click(screen.getByRole("button", { name: /나고야역 쇼핑/ }));

    expect(getMapPresentationState()).toHaveAttribute("data-focused-place-id", "nagoya-station");
  });

  it("forwards a selected Transport item to the Map route presentation state", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /주부국제공항 → 나고야역/ }));

    expect(getMapPresentationState()).toHaveAttribute("data-focused-route-id", "day-1-chubu-to-nagoya");
  });

  it("updates NOW with the selected Timeline place without adding route estimates", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("tab", { name: "Day 5, 9.20" }));
    fireEvent.click(screen.getByRole("button", { name: /나고야역 쇼핑/ }));

    const nowPanel = within(screen.getByTestId("glass-now-panel"));
    expect(nowPanel.getByText("선택 장소")).toBeInTheDocument();
    expect(nowPanel.getByRole("heading", { name: "나고야역" })).toBeInTheDocument();
    expect(nowPanel.getByText("나고야역 쇼핑")).toBeInTheDocument();
  });

  it("shows reservation details only for Timeline items with a reservation", () => {
    render(<App />);

    expect(screen.getByTestId("timeline-reservation-indicator-day-1-miyama-ouan-check-in")).toHaveTextContent("예약 완료");
    expect(screen.getAllByRole("button", { name: "예약 완료" })).toHaveLength(1);
    expect(screen.queryByRole("button", { name: "예약 요청" })).not.toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: "예약 완료" })[0]);
    expect(screen.getByLabelText("예약 상세")).toHaveTextContent("9/16 ~ 9/18, 2연박 예약 완료");
  });

  it("opens Preparation UI and keeps Todo completion as local presentation state", () => {
    render(<App />);

    fireEvent.click(screen.getByTestId("preparation-action"));
    expect(screen.getByRole("dialog", { name: "여행 준비" })).toBeInTheDocument();

    const todo = within(screen.getByRole("dialog", { name: "여행 준비" })).getByRole("button", { name: /JR 특급 시나노/ });
    expect(todo).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(todo);
    expect(todo).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("preparation-action")).toHaveTextContent("준비 4/7");
  });

  it("does not render the Liquid Glass POC selector", () => {
    render(<App />);

    expect(screen.queryByTestId("liquid-glass-renderer-selector")).not.toBeInTheDocument();
  });
});
