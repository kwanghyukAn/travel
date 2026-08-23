import { motion, useReducedMotion } from "motion/react"
import { useState } from "react"

import { nagoya2026Trip } from "@/data/trips/nagoya-2026"
import type { ItineraryItem, TripDay } from "@/domain/trip"

type Direction = "map-glass-hybrid" | "spatial-travel" | "editorial-map" | "native-mobile"

const directions: Array<{ id: Direction; label: string; short: string }> = [
  { id: "map-glass-hybrid", label: "D Map Glass Hybrid", short: "D" },
  { id: "spatial-travel", label: "E Spatial Travel", short: "E" },
  { id: "editorial-map", label: "F Editorial + Map", short: "F" },
  { id: "native-mobile", label: "G Native-like Mobile", short: "G" },
]

const kindLabel: Record<ItineraryItem["kind"], string> = {
  flight: "항공",
  transport: "이동",
  accommodation: "숙소",
  place: "장소",
  meal: "식사",
  activity: "활동",
  "free-time": "자유시간",
}

const kindTone: Record<ItineraryItem["kind"], string> = {
  flight: "bg-sky-400",
  transport: "bg-amber-400",
  accommodation: "bg-violet-400",
  place: "bg-emerald-400",
  meal: "bg-rose-400",
  activity: "bg-teal-400",
  "free-time": "bg-slate-400",
}

function dayDate(day: TripDay) {
  const [, month, date] = day.date.split("-")
  return `${Number(month)}.${Number(date)}`
}

function timeLabel(item: ItineraryItem) {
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

function itemPlace(item: ItineraryItem) {
  if (item.kind === "transport") {
    const from = nagoya2026Trip.places.find((place) => place.id === item.transport.fromPlaceId)?.name
    const to = nagoya2026Trip.places.find((place) => place.id === item.transport.toPlaceId)?.name
    return from && to ? `${from} → ${to}` : undefined
  }

  const placeId = "placeId" in item ? item.placeId : undefined
  return nagoya2026Trip.places.find((place) => place.id === placeId)?.name
}

function V2DaySelector({ selectedDayId, onSelect, inverted = false, segmented = false }: { selectedDayId: string; onSelect: (id: string) => void; inverted?: boolean; segmented?: boolean }) {
  return (
    <div aria-label="V2 여행 일자 선택" className={`flex min-w-0 ${segmented ? "rounded-2xl p-1" : "gap-1 overflow-x-auto"} ${inverted ? "bg-white/10" : segmented ? "bg-slate-900/5" : ""}`} role="tablist">
      {nagoya2026Trip.days.map((day, index) => {
        const active = selectedDayId === day.id
        return (
          <button
            aria-label={`Day ${index + 1}, ${dayDate(day)}`}
            aria-selected={active}
            className={`relative h-11 shrink-0 rounded-xl px-3 text-xs font-semibold transition-colors ${segmented ? "flex-1" : "min-w-16"} ${active ? inverted ? "bg-white text-slate-950 shadow-[0_8px_18px_rgba(0,0,0,0.16)]" : "bg-slate-950 text-white shadow-sm" : inverted ? "text-white/65 hover:bg-white/10 hover:text-white" : "text-slate-500 hover:bg-slate-900/5 hover:text-slate-950"}`}
            key={day.id}
            onClick={() => onSelect(day.id)}
            role="tab"
            type="button"
          >
            <span className="block">Day {index + 1}</span>
            {!segmented ? <span className="mt-0.5 block text-[10px] font-normal opacity-70">{dayDate(day)}</span> : null}
          </button>
        )
      })}
    </div>
  )
}

function AbstractMap({ selectedDayId, dark = false, compact = false }: { selectedDayId: string; dark?: boolean; compact?: boolean }) {
  const selectedIndex = nagoya2026Trip.days.findIndex((day) => day.id === selectedDayId)
  const nodes = [
    { x: 31, y: 69 },
    { x: 76, y: 37 },
    { x: 127, y: 66 },
    { x: 178, y: 31 },
    { x: 232, y: 55 },
  ]

  return (
    <div aria-label="추상 경로 지도 placeholder" className={`relative isolate overflow-hidden ${compact ? "h-40" : "h-60"}`} data-testid="v2-map-placeholder">
      <div className={`absolute inset-0 ${dark ? "bg-[#0c1726]" : "bg-[#cbdad5]"}`} />
      <div className={`absolute inset-0 opacity-55 ${dark ? "bg-[linear-gradient(rgba(122,180,196,.09)_1px,transparent_1px),linear-gradient(90deg,rgba(122,180,196,.09)_1px,transparent_1px)]" : "bg-[linear-gradient(rgba(15,89,95,.10)_1px,transparent_1px),linear-gradient(90deg,rgba(15,89,95,.10)_1px,transparent_1px)]"} bg-[size:24px_24px]`} />
      <svg aria-hidden="true" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 264 100">
        <path d="M-15 76 C35 38, 62 99, 108 63 S178 5, 280 44" fill="none" stroke={dark ? "rgba(174,242,240,.16)" : "rgba(16,83,81,.18)"} strokeWidth="16" />
        <path d="M-15 76 C35 38, 62 99, 108 63 S178 5, 280 44" fill="none" stroke={dark ? "rgba(174,242,240,.24)" : "rgba(16,83,81,.22)"} strokeDasharray="2 6" strokeWidth="1" />
        {nodes.slice(0, -1).map((node, index) => (
          <path d={`M${node.x} ${node.y} C${node.x + 16} ${node.y - 13}, ${nodes[index + 1].x - 18} ${nodes[index + 1].y + 13}, ${nodes[index + 1].x} ${nodes[index + 1].y}`} fill="none" key={index} stroke={index === selectedIndex || index + 1 === selectedIndex ? dark ? "#8ff4e9" : "#075f5b" : dark ? "rgba(201,249,244,.28)" : "rgba(7,95,91,.25)"} strokeLinecap="round" strokeWidth={index === selectedIndex || index + 1 === selectedIndex ? 3.5 : 1.5} />
        ))}
        {nodes.map((node, index) => (
          <g key={index}>
            <circle cx={node.x} cy={node.y} fill={index === selectedIndex ? dark ? "#d8fffb" : "#f8fffd" : dark ? "#152f40" : "#f1f8f5"} r={index === selectedIndex ? 7 : 4.5} stroke={index === selectedIndex ? dark ? "#6ee7dc" : "#05726c" : dark ? "#5e8290" : "#5e8b87"} strokeWidth="1.4" />
          </g>
        ))}
      </svg>
      <div className={`absolute left-4 top-4 text-[10px] font-semibold tracking-[0.22em] ${dark ? "text-teal-100/75" : "text-teal-950/65"}`}>ABSTRACT ROUTE · DAY {selectedIndex + 1}</div>
      <div className={`absolute bottom-3 left-4 text-xs ${dark ? "text-slate-300" : "text-teal-950/70"}`}>실제 지도 없이 경로 관계만 표현</div>
    </div>
  )
}

function GlassNow({ day, dark = false, compact = false }: { day: TripDay; dark?: boolean; compact?: boolean }) {
  const now = day.items[0]
  return (
    <section aria-label="NOW" className={`rounded-[1.35rem] border p-4 backdrop-blur-xl ${dark ? "border-white/25 bg-slate-950/48 text-white shadow-[0_18px_46px_rgba(0,0,0,.34),inset_0_1px_0_rgba(255,255,255,.13)]" : "border-white/75 bg-white/58 text-slate-950 shadow-[0_18px_46px_rgba(18,65,60,.18),inset_0_1px_0_rgba(255,255,255,.75)]"}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={`text-[10px] font-bold tracking-[0.18em] ${dark ? "text-teal-100" : "text-teal-800"}`}>NOW · DAY {nagoya2026Trip.days.indexOf(day) + 1}</p>
          <h2 className={`mt-1.5 text-base font-semibold leading-snug ${compact ? "line-clamp-2" : ""}`}>{now.title}</h2>
          <p className={`mt-1 text-xs ${dark ? "text-white/70" : "text-slate-700"}`}>{timeLabel(now)}</p>
        </div>
        <button className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-xs font-bold ${dark ? "bg-teal-200 text-slate-950" : "bg-slate-950 text-white"}`} type="button">보기</button>
      </div>
    </section>
  )
}

function JourneyTimeline({ day, dark = false, spatial = false, editorial = false }: { day: TripDay; dark?: boolean; spatial?: boolean; editorial?: boolean }) {
  const reduceMotion = useReducedMotion()

  return (
    <section aria-labelledby="v2-timeline-heading">
      <div className="mb-5 flex items-end justify-between">
        <div>
          <p className={`text-[10px] font-bold tracking-[0.2em] ${dark ? "text-teal-200" : "text-teal-800"}`}>TODAY'S THREAD</p>
          <h2 className={`mt-1 text-2xl font-semibold tracking-tight ${dark ? "text-white" : "text-slate-950"}`} id="v2-timeline-heading">{day.label} · {dayDate(day)}</h2>
        </div>
        <span className={`text-xs ${dark ? "text-white/50" : "text-slate-500"}`}>{day.items.length} stops</span>
      </div>
      <motion.ol animate={{ opacity: 1, y: 0 }} className={`relative ${spatial ? "space-y-0" : "space-y-5"}`} initial={reduceMotion ? false : { opacity: 0, y: 5 }} key={day.id} transition={{ duration: 0.18 }}>
        <div aria-hidden="true" className={`absolute bottom-3 left-[5px] top-3 w-px ${dark ? "bg-white/15" : "bg-slate-200"}`} />
        {day.items.map((item, index) => (
          <li className={`relative grid grid-cols-[12px_minmax(0,1fr)] gap-3 ${spatial ? "py-3" : ""}`} key={item.id}>
            <span aria-hidden="true" className={`relative z-10 mt-1.5 h-3 w-3 rounded-full ring-4 ${kindTone[item.kind]} ${dark ? "ring-[#101e2a]" : "ring-[#f7faf8]"}`} />
            <div className={`${spatial && index % 2 === 1 ? "ml-5" : ""}`}>
              <div className="flex items-baseline justify-between gap-3"><span className={`text-[10px] font-bold tracking-wide ${dark ? "text-teal-100/75" : "text-slate-500"}`}>{kindLabel[item.kind]} · {timeLabel(item)}</span>{editorial ? <span className={`text-xs font-serif ${dark ? "text-white/40" : "text-slate-400"}`}>{String(index + 1).padStart(2, "0")}</span> : null}</div>
              <p className={`mt-1 text-[15px] font-medium leading-snug ${dark ? "text-white" : "text-slate-900"}`}>{item.title}</p>
              {itemPlace(item) ? <p className={`mt-1 text-xs ${dark ? "text-white/55" : "text-slate-500"}`}>{itemPlace(item)}</p> : null}
            </div>
          </li>
        ))}
      </motion.ol>
    </section>
  )
}

function WalletShortcut({ dark = false }: { dark?: boolean }) {
  return <button className={`flex h-11 items-center gap-2 rounded-full px-4 text-xs font-semibold backdrop-blur-md ${dark ? "border border-white/15 bg-white/10 text-white" : "border border-white/70 bg-white/60 text-slate-800 shadow-[0_8px_22px_rgba(18,65,60,.1)]"}`} type="button">Travel Wallet <span className="text-base leading-none">↗</span></button>
}

function MapGlassHybrid({ day, selectedDayId, onDaySelect }: ViewProps) {
  return (
    <div className="min-h-svh bg-[#edf4f0] pb-10 text-slate-950">
      <header className="mx-auto flex max-w-lg items-center justify-between px-5 pb-4 pt-[calc(env(safe-area-inset-top)+1.25rem)]"><div><p className="text-[10px] font-bold tracking-[0.2em] text-teal-800">NAGOYA · 2026</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">여행의 다음 장면</h1></div><WalletShortcut /></header>
      <section className="relative mx-auto max-w-lg px-3"><div className="overflow-hidden rounded-[2rem] shadow-[0_24px_60px_rgba(18,65,60,.16)]"><AbstractMap selectedDayId={selectedDayId} /></div><div className="absolute inset-x-7 top-4"><GlassNow day={day} /></div><div className="absolute bottom-3 left-7 right-7"><V2DaySelector inverted onSelect={onDaySelect} selectedDayId={selectedDayId} /></div></section>
      <div className="mx-auto max-w-lg px-6 pt-9"><JourneyTimeline day={day} editorial /></div>
    </div>
  )
}

function SpatialTravel({ day, selectedDayId, onDaySelect }: ViewProps) {
  return (
    <div className="min-h-svh overflow-hidden bg-[#07151d] pb-10 text-white">
      <header className="mx-auto flex max-w-lg items-center justify-between px-5 pb-5 pt-[calc(env(safe-area-inset-top)+1.25rem)]"><div><p className="text-[10px] font-bold tracking-[0.22em] text-teal-200">SPATIAL TRAVEL</p><h1 className="mt-1 text-3xl font-semibold tracking-tight">경로를 따라<br />하루를 걷다</h1></div><WalletShortcut dark /></header>
      <section className="relative mx-auto max-w-lg px-3"><div className="overflow-hidden rounded-[2rem] border border-white/10 shadow-[0_24px_80px_rgba(0,0,0,.32)]"><AbstractMap dark selectedDayId={selectedDayId} /></div><div className="absolute bottom-3 left-6 right-6"><V2DaySelector inverted onSelect={onDaySelect} selectedDayId={selectedDayId} /></div></section>
      <div className="mx-auto max-w-lg px-6 pt-6"><GlassNow dark day={day} /><div className="mt-8"><JourneyTimeline dark day={day} spatial /></div></div>
    </div>
  )
}

function EditorialFloatingMap({ day, selectedDayId, onDaySelect }: ViewProps) {
  return (
    <div className="min-h-svh bg-[#fbfaf7] pb-12 text-stone-900">
      <header className="mx-auto max-w-lg px-6 pb-7 pt-[calc(env(safe-area-inset-top)+2.5rem)]"><p className="font-serif text-sm italic text-stone-500">A five-day field note · September 2026</p><h1 className="mt-3 max-w-sm font-serif text-5xl leading-[0.92] tracking-tight">나고야의<br />리듬을 따라</h1><p className="mt-5 max-w-xs text-sm leading-relaxed text-stone-600">이동과 머무름이 이어지는 오늘의 장면을 가볍게 훑어보세요.</p></header>
      <div className="mx-auto max-w-lg px-6"><V2DaySelector onSelect={onDaySelect} selectedDayId={selectedDayId} /></div>
      <div className="mx-auto max-w-lg px-6 pt-8"><GlassNow day={day} /><div className="ml-auto mt-4 w-40 overflow-hidden rounded-[1.5rem] border border-white/80 shadow-[0_16px_36px_rgba(72,62,49,.16)]"><AbstractMap compact selectedDayId={selectedDayId} /></div></div>
      <div className="mx-auto max-w-lg px-7 pt-8"><JourneyTimeline day={day} editorial /></div>
      <div className="mx-auto max-w-lg px-6 pt-8"><WalletShortcut /></div>
    </div>
  )
}

function NativeLikeMobile({ day, selectedDayId, onDaySelect }: ViewProps) {
  return (
    <div className="min-h-svh bg-[#eaf2ee] text-slate-950">
      <header className="mx-auto flex max-w-lg items-center justify-between px-5 pb-4 pt-[calc(env(safe-area-inset-top)+1rem)]"><div><p className="text-[10px] font-bold tracking-[0.2em] text-teal-800">TRIP MODE</p><h1 className="mt-1 text-xl font-semibold">나고야 여행</h1></div><WalletShortcut /></header>
      <section className="relative mx-auto max-w-lg px-3"><div className="overflow-hidden rounded-[2rem] shadow-[0_18px_44px_rgba(18,65,60,.14)]"><AbstractMap compact selectedDayId={selectedDayId} /></div><div className="absolute bottom-3 left-6 right-6"><GlassNow compact day={day} /></div></section>
      <div className="mx-auto max-w-lg px-5 pb-[calc(env(safe-area-inset-bottom)+5.5rem)] pt-7"><JourneyTimeline day={day} /></div>
      <nav aria-label="모바일 탐색" className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-lg px-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)]"><div className="rounded-[1.5rem] border border-white/80 bg-white/70 p-1.5 shadow-[0_-8px_30px_rgba(18,65,60,.12)] backdrop-blur-xl"><V2DaySelector onSelect={onDaySelect} segmented selectedDayId={selectedDayId} /></div></nav>
    </div>
  )
}

interface ViewProps {
  day: TripDay
  selectedDayId: string
  onDaySelect: (id: string) => void
}

export function TravelDashboardExplorationV2({ onShowLegacy }: { onShowLegacy: () => void }) {
  const reduceMotion = useReducedMotion()
  const [direction, setDirection] = useState<Direction>("map-glass-hybrid")
  const [selectedDayId, setSelectedDayId] = useState(nagoya2026Trip.days[0].id)
  const day = nagoya2026Trip.days.find((candidate) => candidate.id === selectedDayId) ?? nagoya2026Trip.days[0]
  const viewProps: ViewProps = { day, selectedDayId, onDaySelect: setSelectedDayId }

  return (
    <main className="min-h-svh bg-slate-950">
      <div className="fixed left-1/2 top-[calc(env(safe-area-inset-top)+0.75rem)] z-30 flex w-[calc(100%-1.5rem)] max-w-sm -translate-x-1/2 items-center rounded-full border border-white/15 bg-slate-950/70 p-1 backdrop-blur-xl"><div className="grid min-w-0 flex-1 grid-cols-4 gap-1">{directions.map((option) => <button aria-label={option.label} className={`h-11 rounded-full text-xs font-bold transition-colors ${direction === option.id ? "bg-white text-slate-950" : "text-white/65 hover:bg-white/10 hover:text-white"}`} key={option.id} onClick={() => setDirection(option.id)} type="button">{option.short}</button>)}</div><button className="ml-1 h-11 shrink-0 rounded-full px-3 text-[10px] font-semibold text-white/65 hover:bg-white/10 hover:text-white" onClick={onShowLegacy} type="button">Legacy</button></div>
      <motion.div animate={{ opacity: 1, y: 0 }} className="pt-[calc(env(safe-area-inset-top)+3.5rem)]" initial={reduceMotion ? false : { opacity: 0, y: 10 }} key={direction} transition={{ duration: 0.2 }}>
        {direction === "map-glass-hybrid" ? <MapGlassHybrid {...viewProps} /> : null}
        {direction === "spatial-travel" ? <SpatialTravel {...viewProps} /> : null}
        {direction === "editorial-map" ? <EditorialFloatingMap {...viewProps} /> : null}
        {direction === "native-mobile" ? <NativeLikeMobile {...viewProps} /> : null}
      </motion.div>
    </main>
  )
}
