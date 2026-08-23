import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { nagoya2026Trip } from "@/data/trips/nagoya-2026"
import type { ItineraryItem, TripDay } from "@/domain/trip"

type DesignId = "map-glass" | "travel-journal" | "dark-cinematic"

interface DesignOption {
  id: DesignId
  label: string
  shortLabel: string
}

const designOptions: DesignOption[] = [
  { id: "map-glass", label: "A Map Glass", shortLabel: "A" },
  { id: "travel-journal", label: "B Travel Journal", shortLabel: "B" },
  { id: "dark-cinematic", label: "C Dark Cinematic", shortLabel: "C" },
]

const itemKindLabel: Record<ItineraryItem["kind"], string> = {
  flight: "항공",
  transport: "이동",
  accommodation: "숙소",
  place: "장소",
  meal: "식사",
  activity: "활동",
  "free-time": "자유시간",
}

const itemKindColor: Record<ItineraryItem["kind"], string> = {
  flight: "bg-sky-500",
  transport: "bg-amber-500",
  accommodation: "bg-violet-500",
  place: "bg-emerald-500",
  meal: "bg-rose-500",
  activity: "bg-teal-500",
  "free-time": "bg-slate-400",
}

function scheduleLabel(item: ItineraryItem) {
  const { schedule } = item

  if (schedule.kind === "timed") {
    const start = schedule.startsAt.slice(11, 16)
    const end = schedule.endsAt?.slice(11, 16)
    return end ? `${start} – ${end}` : start
  }

  if (schedule.kind === "unscheduled") {
    return schedule.timeNote ?? "시간 미정"
  }

  return "하루 일정"
}

function dateLabel(day: TripDay) {
  const [, month, date] = day.date.split("-")
  return `${Number(month)}.${Number(date)}`
}

function placeLabel(item: ItineraryItem) {
  if (item.kind === "transport") {
    const from = nagoya2026Trip.places.find((place) => place.id === item.transport.fromPlaceId)?.name
    const to = nagoya2026Trip.places.find((place) => place.id === item.transport.toPlaceId)?.name
    return from && to ? `${from} → ${to}` : undefined
  }

  const placeId = "placeId" in item ? item.placeId : undefined
  return nagoya2026Trip.places.find((place) => place.id === placeId)?.name
}

function DaySelector({ selectedDayId, onSelect, dark = false }: { selectedDayId: string; onSelect: (dayId: string) => void; dark?: boolean }) {
  return (
    <div aria-label="여행 일자 선택" className="flex gap-2 overflow-x-auto pb-1" role="tablist">
      {nagoya2026Trip.days.map((day, index) => {
        const selected = day.id === selectedDayId
        return (
          <button
            aria-selected={selected}
            className={`min-w-16 rounded-full border px-3 py-2 text-left text-xs transition-colors ${
              selected
                ? dark
                  ? "border-cyan-300 bg-cyan-300 text-slate-950"
                  : "border-slate-900 bg-slate-900 text-white"
                : dark
                  ? "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-400"
            }`}
            id={`day-tab-${day.id}`}
            key={day.id}
            onClick={() => onSelect(day.id)}
            role="tab"
            type="button"
          >
            <span className="block font-semibold">Day {index + 1}</span>
            <span className="mt-0.5 block opacity-75">{dateLabel(day)}</span>
          </button>
        )
      })}
    </div>
  )
}

function RouteSchematic({ selectedDayId, dark = false, compact = false }: { selectedDayId: string; dark?: boolean; compact?: boolean }) {
  const selectedIndex = nagoya2026Trip.days.findIndex((day) => day.id === selectedDayId)
  const nodes = [
    { x: 28, y: 76 },
    { x: 72, y: 38 },
    { x: 130, y: 71 },
    { x: 181, y: 32 },
    { x: 235, y: 61 },
  ]

  return (
    <div aria-label="여행 경로 placeholder" className={`relative overflow-hidden ${compact ? "h-36" : "h-60"}`} data-testid="map-placeholder">
      <div className={`absolute inset-0 ${dark ? "bg-[#101a2a]" : "bg-[#dce8e8]"}`} />
      <svg aria-hidden="true" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 264 110">
        <path d="M28 76 C48 67, 50 43, 72 38 S105 62, 130 71 S162 45, 181 32 S214 44, 235 61" fill="none" stroke={dark ? "rgba(148, 226, 240, 0.3)" : "rgba(22, 78, 99, 0.28)"} strokeDasharray="4 5" strokeWidth="1.5" />
        {nodes.slice(0, -1).map((node, index) => (
          <path d={`M${node.x} ${node.y} L${nodes[index + 1].x} ${nodes[index + 1].y}`} key={index} stroke={index === selectedIndex || index + 1 === selectedIndex ? (dark ? "#7dd3fc" : "#0f766e") : "transparent"} strokeLinecap="round" strokeWidth="3" />
        ))}
        {nodes.map((node, index) => (
          <g key={index}>
            <circle cx={node.x} cy={node.y} fill={index === selectedIndex ? (dark ? "#a5f3fc" : "#0f766e") : dark ? "#26384d" : "#f8fafc"} r={index === selectedIndex ? 7 : 5} stroke={dark ? "#7dd3fc" : "#155e75"} strokeWidth="1.5" />
            <text fill={dark ? "#e2e8f0" : "#164e63"} fontSize="8" textAnchor="middle" x={node.x} y={node.y + 18}>Day {index + 1}</text>
          </g>
        ))}
      </svg>
      <p className={`absolute left-4 top-4 text-[10px] font-semibold uppercase tracking-[0.2em] ${dark ? "text-cyan-100/70" : "text-cyan-950/65"}`}>Route placeholder · no live map</p>
      <p className={`absolute bottom-3 left-4 text-xs ${dark ? "text-slate-300" : "text-slate-600"}`}>선택된 Day {selectedIndex + 1} 경로를 강조한 schematic</p>
    </div>
  )
}

function NowPanel({ day, dark = false, glass = false }: { day: TripDay; dark?: boolean; glass?: boolean }) {
  const item = day.items[0]
  return (
    <section aria-label="NOW" className={`relative ${glass ? "border border-white/60 bg-white/72 shadow-[0_18px_50px_rgba(15,23,42,0.14)] backdrop-blur-[var(--glass-blur)]" : dark ? "border border-cyan-200/15 bg-slate-900/80" : "border border-slate-200 bg-white"} rounded-2xl p-4`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className={`text-[10px] font-bold tracking-[0.18em] ${dark ? "text-cyan-200" : "text-teal-700"}`}>NOW · DAY {nagoya2026Trip.days.indexOf(day) + 1}</p>
          <h2 className={`mt-2 text-lg font-semibold leading-snug ${dark ? "text-slate-50" : "text-slate-950"}`}>{item.title}</h2>
          <p className={`mt-1 text-sm ${dark ? "text-slate-300" : "text-slate-600"}`}>{scheduleLabel(item)}</p>
        </div>
        <Button className={dark ? "bg-cyan-200 text-slate-950 hover:bg-cyan-100" : "bg-slate-950 text-white hover:bg-slate-800"} size="sm" type="button">
          일정 보기
        </Button>
      </div>
    </section>
  )
}

function Timeline({ day, variant, dark = false }: { day: TripDay; variant: DesignId; dark?: boolean }) {
  const reduceMotion = useReducedMotion()
  const journal = variant === "travel-journal"

  return (
    <section aria-labelledby="timeline-heading">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <p className={`text-xs font-semibold uppercase tracking-[0.16em] ${dark ? "text-cyan-200" : "text-slate-500"}`}>Timeline</p>
          <h2 className={`mt-1 text-xl font-semibold ${dark ? "text-white" : "text-slate-950"}`} id="timeline-heading">{day.label} · {dateLabel(day)}</h2>
        </div>
        <span className={`text-xs ${dark ? "text-slate-400" : "text-slate-500"}`}>{day.items.length}개 일정</span>
      </div>
      <AnimatePresence mode="wait">
        <motion.ol animate={{ opacity: 1, y: 0 }} className={`${journal ? "space-y-0" : "space-y-2"}`} exit={reduceMotion ? undefined : { opacity: 0, y: -5 }} initial={reduceMotion ? false : { opacity: 0, y: 5 }} key={day.id} transition={{ duration: 0.18 }}>
          {day.items.map((item, index) => (
            <li className={`relative flex gap-3 ${journal ? "border-l border-stone-300 py-4 pl-5 last:pb-1" : "rounded-xl border p-3"} ${dark ? "border-white/10 bg-white/[0.03]" : journal ? "bg-transparent" : "border-slate-200 bg-white"}`} key={item.id}>
              <span aria-hidden="true" className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${itemKindColor[item.kind]} ${journal ? "absolute -left-1.5" : ""}`} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                  <span className={`text-[11px] font-semibold ${dark ? "text-cyan-100" : "text-slate-500"}`}>{itemKindLabel[item.kind]} · {scheduleLabel(item)}</span>
                  {journal ? <span className="font-serif text-xs text-stone-400">{String(index + 1).padStart(2, "0")}</span> : null}
                </div>
                <p className={`mt-1 text-sm font-medium leading-snug ${dark ? "text-slate-100" : "text-slate-900"}`}>{item.title}</p>
                {placeLabel(item) ? <p className={`mt-1 text-xs ${dark ? "text-slate-400" : "text-slate-500"}`}>{placeLabel(item)}</p> : null}
              </div>
            </li>
          ))}
        </motion.ol>
      </AnimatePresence>
    </section>
  )
}

function WalletEntry({ dark = false }: { dark?: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <section className={`rounded-2xl border p-4 ${dark ? "border-white/10 bg-white/[0.03]" : "border-slate-200 bg-white"}`}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className={`text-xs font-semibold uppercase tracking-[0.14em] ${dark ? "text-cyan-200" : "text-slate-500"}`}>Travel Wallet</p>
          <p className={`mt-1 text-sm ${dark ? "text-slate-300" : "text-slate-600"}`}>여행 문서를 한곳에서 확인</p>
        </div>
        <Button onClick={() => setOpen((current) => !current)} size="sm" type="button" variant={dark ? "secondary" : "outline"}>
          {open ? "닫기" : "열기"}
        </Button>
      </div>
      {open ? <p className={`mt-4 border-t pt-4 text-sm ${dark ? "border-white/10 text-slate-300" : "border-slate-100 text-slate-600"}`}>아직 등록된 여행 문서가 없습니다.</p> : null}
    </section>
  )
}

function MapGlass({ day, selectedDayId, onDaySelect }: { day: TripDay; selectedDayId: string; onDaySelect: (id: string) => void }) {
  return (
    <div className="overflow-hidden rounded-[2rem] bg-[#f5f7f7] shadow-[0_22px_60px_rgba(15,23,42,0.12)]">
      <header className="flex items-center justify-between px-5 pb-3 pt-5">
        <div><p className="text-xs font-semibold tracking-[0.16em] text-teal-700">TRAVEL DASHBOARD</p><h1 className="mt-1 text-xl font-semibold text-slate-950">나고야, 2026</h1></div>
        <span className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm">9.16 – 9.20</span>
      </header>
      <section className="relative mx-3 overflow-hidden rounded-[1.6rem] border border-slate-200 bg-slate-100">
        <RouteSchematic selectedDayId={selectedDayId} />
        <div className="absolute inset-x-3 top-3"><NowPanel day={day} glass /></div>
        <div className="absolute bottom-3 left-3 right-3"><DaySelector onSelect={onDaySelect} selectedDayId={selectedDayId} /></div>
      </section>
      <div className="space-y-6 px-5 py-7"><Timeline day={day} variant="map-glass" /><WalletEntry /></div>
    </div>
  )
}

function TravelJournal({ day, selectedDayId, onDaySelect }: { day: TripDay; selectedDayId: string; onDaySelect: (id: string) => void }) {
  return (
    <div className="rounded-[2rem] bg-[#fcfbf8] px-5 py-7 text-stone-900 shadow-[0_22px_60px_rgba(68,64,60,0.1)]">
      <header className="border-b border-stone-200 pb-6"><p className="font-serif text-sm italic text-stone-500">September 2026 · Japan</p><h1 className="mt-2 font-serif text-4xl leading-none tracking-tight">나고야에서<br />가미코치까지</h1><p className="mt-4 max-w-xs text-sm leading-relaxed text-stone-600">4박 5일 동안 이어지는 이동과 쉼의 기록. 오늘의 장면을 따라가세요.</p></header>
      <div className="py-5"><DaySelector onSelect={onDaySelect} selectedDayId={selectedDayId} /></div>
      <NowPanel day={day} />
      <div className="my-8 overflow-hidden rounded-2xl border border-stone-200"><RouteSchematic compact selectedDayId={selectedDayId} /></div>
      <Timeline day={day} variant="travel-journal" />
      <div className="mt-8"><WalletEntry /></div>
    </div>
  )
}

function DarkCinematic({ day, selectedDayId, onDaySelect }: { day: TripDay; selectedDayId: string; onDaySelect: (id: string) => void }) {
  return (
    <div className="overflow-hidden rounded-[2rem] bg-[#09111d] text-white shadow-[0_22px_60px_rgba(2,8,23,0.34)]">
      <header className="px-5 pb-5 pt-6"><p className="text-[10px] font-bold tracking-[0.25em] text-cyan-200">TRAVEL / 2026</p><div className="mt-3 flex items-end justify-between"><h1 className="text-3xl font-semibold tracking-tight">Nagoya<br />Night Route</h1><span className="mb-1 text-xs text-slate-400">5 DAYS</span></div></header>
      <section className="relative border-y border-cyan-100/10"><RouteSchematic dark selectedDayId={selectedDayId} /><div className="absolute bottom-3 left-3 right-3"><DaySelector dark onSelect={onDaySelect} selectedDayId={selectedDayId} /></div></section>
      <div className="space-y-6 px-5 py-6"><NowPanel dark day={day} /><Timeline dark day={day} variant="dark-cinematic" /><WalletEntry dark /></div>
    </div>
  )
}

export function TravelDashboardExploration() {
  const reduceMotion = useReducedMotion()
  const [design, setDesign] = useState<DesignId>("map-glass")
  const [selectedDayId, setSelectedDayId] = useState(nagoya2026Trip.days[0].id)
  const day = nagoya2026Trip.days.find((candidate) => candidate.id === selectedDayId) ?? nagoya2026Trip.days[0]

  return (
    <main className="min-h-svh bg-slate-100 px-4 py-6 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-md">
        <header className="mb-5"><p className="text-xs font-semibold tracking-[0.16em] text-slate-500">DESIGN EXPLORATION</p><h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">Travel Dashboard</h1><p className="mt-1 text-sm text-slate-600">동일한 나고야 여행 데이터로 비교하는 3가지 방향</p></header>
        <nav aria-label="디자인 방향 선택" className="mb-5 grid grid-cols-3 gap-2">
          {designOptions.map((option) => (
            <button aria-label={option.label} className={`rounded-xl border px-2 py-2.5 text-xs font-semibold transition-colors ${design === option.id ? "border-slate-950 bg-slate-950 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-slate-400"}`} key={option.id} onClick={() => setDesign(option.id)} type="button">
              <span className="sm:hidden">{option.shortLabel}</span><span className="hidden sm:inline">{option.label}</span>
              <span className="sr-only sm:hidden"> {option.label.slice(2)}</span>
            </button>
          ))}
        </nav>
        <motion.div animate={{ opacity: 1, y: 0 }} initial={reduceMotion ? false : { opacity: 0, y: 8 }} key={design} transition={{ duration: 0.22 }}>
          {design === "map-glass" ? <MapGlass day={day} onDaySelect={setSelectedDayId} selectedDayId={selectedDayId} /> : null}
          {design === "travel-journal" ? <TravelJournal day={day} onDaySelect={setSelectedDayId} selectedDayId={selectedDayId} /> : null}
          {design === "dark-cinematic" ? <DarkCinematic day={day} onDaySelect={setSelectedDayId} selectedDayId={selectedDayId} /> : null}
        </motion.div>
      </div>
    </main>
  )
}
