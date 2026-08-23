import { motion, useReducedMotion } from "motion/react"
import { useMemo, useState } from "react"

import { nagoya2026Trip } from "@/data/trips/nagoya-2026"
import type { ItineraryItem, ItineraryItemId, TripDay } from "@/domain/trip"
import { getMapDayViewState } from "@/features/map/map-day-view-state-adapter"
import { getTimelinePlaceFocusTarget } from "@/features/map/timeline-place-focus-adapter"
import { getTimelineTransportFocusTarget } from "@/features/map/timeline-transport-focus-adapter"
import { TravelMap } from "@/features/map/travel-map"
import { useSelectedDayRoutePolylines } from "@/features/map/use-selected-day-route-polylines"
import { routeUxStatusLabel } from "@/features/map/route-ux-state"
import type { AttachmentViewModel } from "@/features/travel-dashboard/attachment-view-model"
import { getAttachmentViewModels, getAttachmentViewModelsForIds } from "@/features/travel-dashboard/attachment-view-model"
import { getNowViewModel } from "@/features/travel-dashboard/now-view-model"
import type { ReservationViewModel } from "@/features/travel-dashboard/reservation-view-model"
import { getReservationViewModel } from "@/features/travel-dashboard/reservation-view-model"
import { getTimelineItemViewModel } from "@/features/travel-dashboard/timeline-item-view-model"
import type { TodoViewModel } from "@/features/travel-dashboard/todo-view-model"
import { getTodoViewModels } from "@/features/travel-dashboard/todo-view-model"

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

function itemPlace(item: ItineraryItem) {
  if (item.kind === "transport") {
    const from = nagoya2026Trip.places.find((place) => place.id === item.transport.fromPlaceId)?.name
    const to = nagoya2026Trip.places.find((place) => place.id === item.transport.toPlaceId)?.name
    return from && to ? `${from} → ${to}` : undefined
  }

  const placeId = "placeId" in item ? item.placeId : undefined
  return nagoya2026Trip.places.find((place) => place.id === placeId)?.name
}

function DayTabs({ selectedDayId, onSelect }: { selectedDayId: string; onSelect: (dayId: string) => void }) {
  return (
    <div aria-label="여행 일자 선택" className="grid grid-cols-5 gap-1 p-1.5" data-testid="bottom-day-navigation" role="tablist">
      {nagoya2026Trip.days.map((day, index) => {
        const active = selectedDayId === day.id
        return (
          <button
            aria-label={`Day ${index + 1}, ${dayDate(day)}`}
            aria-selected={active}
            className={`relative h-11 rounded-[1.05rem] text-xs font-bold transition-colors ${active ? "floating-selected-day text-slate-950" : "text-slate-800/85 hover:text-slate-950"}`}
            key={day.id}
            onClick={() => onSelect(day.id)}
            role="tab"
            type="button"
          >
            Day {index + 1}
          </button>
        )
      })}
    </div>
  )
}

function BottomDayNavigation({ selectedDayId, onSelect }: { selectedDayId: string; onSelect: (dayId: string) => void }) {
  return (
    <div className="glass-floating-navigation h-full rounded-[1.875rem] border" data-testid="glass-day-navigation">
      <DayTabs onSelect={onSelect} selectedDayId={selectedDayId} />
    </div>
  )
}

function NowPanel({ day, selectedItemId }: { day: TripDay; selectedItemId?: ItineraryItemId }) {
  const now = getNowViewModel(nagoya2026Trip, day, selectedItemId)

  if (!now) {
    return null
  }

  return (
    <section aria-label="NOW" className="now-glass-capsule glass-surface-strong w-fit max-w-[min(17.5rem,calc(100vw-3rem))] rounded-[1.35rem] border px-3 py-2.5" data-testid="glass-now-panel">
      <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.18em] text-teal-800">
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-teal-600" />
        {now.status}
      </p>
      <h2 className="mt-1 text-sm font-semibold leading-snug text-slate-950">{now.title}</h2>
      {now.context ? <p className="mt-1 text-xs leading-snug text-slate-600">{now.context}</p> : null}
    </section>
  )
}

function AttachmentPreview({ attachment, onClose }: { attachment: AttachmentViewModel; onClose: () => void }) {
  return (
    <div aria-label={`${attachment.title} 이미지 미리보기`} aria-modal="true" className="fixed inset-0 z-30 grid place-items-center bg-slate-950/45 p-5 backdrop-blur-sm" role="dialog">
      <div className="w-full max-w-sm rounded-2xl bg-white p-3 shadow-2xl">
        <div className="mb-2 flex items-center justify-between gap-3 px-1">
          <p className="min-w-0 truncate text-sm font-semibold text-slate-900">{attachment.title}</p>
          <button aria-label="이미지 미리보기 닫기" className="h-11 shrink-0 rounded-xl px-3 text-sm font-semibold text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700" onClick={onClose} type="button">닫기</button>
        </div>
        <img alt={attachment.title} className="max-h-[70svh] w-full rounded-xl object-contain" src={attachment.href} />
      </div>
    </div>
  )
}

function AttachmentActions({
  attachments,
  onPreview,
}: {
  attachments: AttachmentViewModel[]
  onPreview: (attachment: AttachmentViewModel) => void
}) {
  const [open, setOpen] = useState(false)

  if (attachments.length === 0) {
    return null
  }

  return (
    <div className="mt-2">
      <button
        aria-expanded={open}
        className="min-h-11 rounded-lg px-2 text-xs font-semibold text-teal-800 hover:bg-teal-950/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        onClick={() => setOpen((current) => !current)}
        type="button"
      >
        문서 {attachments.length}개
      </button>
      {open ? (
        <div aria-label="일정 첨부 문서" className="mt-1.5 grid gap-1 border-l border-teal-900/15 pl-2">
          {attachments.map((attachment) => attachment.action === "preview-image" ? (
            <button
              className="min-h-11 rounded-lg px-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-950/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              key={attachment.id}
              onClick={() => onPreview(attachment)}
              type="button"
            >
              {attachment.title}
            </button>
          ) : (
            <a
              className="flex min-h-11 items-center rounded-lg px-2 text-xs font-medium text-slate-700 hover:bg-slate-950/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              href={attachment.href}
              key={attachment.id}
              rel="noreferrer"
              target="_blank"
            >
              {attachment.title}
            </a>
          ))}
        </div>
      ) : null}
    </div>
  )
}

function ReservationDetails({
  reservation,
  attachments,
  onPreview,
}: {
  reservation: ReservationViewModel
  attachments: AttachmentViewModel[]
  onPreview: (attachment: AttachmentViewModel) => void
}) {
  const [open, setOpen] = useState(false)

  return (
    <div className="mt-2">
      <button
        aria-expanded={open}
        className="min-h-11 rounded-lg px-2 text-xs font-semibold text-violet-800 hover:bg-violet-950/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700"
        onClick={() => setOpen((current) => !current)}
        type="button"
      >
        {reservation.statusLabel}
      </button>
      {open ? (
        <div aria-label="예약 상세" className="mt-1.5 grid gap-1.5 border-l border-violet-900/15 pl-3 text-xs leading-relaxed text-slate-600">
          {reservation.providerName ? <p><span className="font-semibold text-slate-700">예약처</span> · {reservation.providerName}</p> : null}
          {reservation.referenceNumber ? <p><span className="font-semibold text-slate-700">예약 번호</span> · {reservation.referenceNumber}</p> : null}
          {reservation.notes ? <p>{reservation.notes}</p> : null}
          <AttachmentActions attachments={attachments} onPreview={onPreview} />
        </div>
      ) : null}
    </div>
  )
}

function dueDateLabel(dueDate: string) {
  const [, month, date] = dueDate.split("-")
  return `${Number(month)}.${Number(date)}까지`
}

function PreparationSheet({
  todos,
  onClose,
  onToggle,
}: {
  todos: TodoViewModel[]
  onClose: () => void
  onToggle: (todoId: string) => void
}) {
  const completedCount = todos.filter((todo) => todo.completed).length

  return (
    <div aria-label="여행 준비" aria-modal="true" className="fixed inset-0 z-30 flex items-end bg-slate-950/30 backdrop-blur-sm" role="dialog">
      <section className="surface-elevated w-full rounded-t-[2rem] px-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] pt-3 shadow-[0_-18px_48px_oklch(0.22_0.06_178_/_22%)]">
        <div className="glass-surface mx-auto mb-4 flex max-w-lg items-center justify-between rounded-2xl border px-3 py-2">
          <div>
            <p className="text-[10px] font-bold tracking-[0.18em] text-teal-800">PREPARATION</p>
            <h2 className="text-lg font-semibold tracking-tight text-slate-950">여행 준비</h2>
          </div>
          <button aria-label="여행 준비 닫기" className="h-11 rounded-xl px-3 text-sm font-semibold text-slate-600 hover:bg-slate-950/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700" onClick={onClose} type="button">닫기</button>
        </div>
        <p className="mb-3 text-xs text-slate-500">{completedCount}/{todos.length} 완료</p>
        <ul className="mx-auto grid max-w-lg gap-2">
          {todos.map((todo) => (
            <li key={todo.id}>
              <button
                aria-pressed={todo.completed}
                className={`min-h-11 w-full rounded-xl border px-3 py-2 text-left transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${todo.completed ? "border-teal-900/10 bg-teal-950/[0.06] text-slate-500" : "border-slate-900/8 bg-white text-slate-800"}`}
                onClick={() => onToggle(todo.id)}
                type="button"
              >
                <span className="flex items-start gap-2">
                  <span aria-hidden="true" className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[10px] ${todo.completed ? "border-teal-700 bg-teal-700 text-white" : "border-slate-400 text-transparent"}`}>✓</span>
                  <span className="min-w-0">
                    <span className={`block text-sm font-medium leading-snug ${todo.completed ? "line-through" : ""}`}>{todo.title}</span>
                    <span className="mt-1 block text-xs leading-snug text-slate-500">
                      {todo.dueDate ? dueDateLabel(todo.dueDate) : null}
                      {todo.dueDate && todo.relatedItineraryItem ? " · " : null}
                      {todo.relatedItineraryItem ? todo.relatedItineraryItem.title : null}
                    </span>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function PreparationAction({ completedCount, totalCount, onOpen }: { completedCount: number; totalCount: number; onOpen: () => void }) {
  return (
    <button
      aria-haspopup="dialog"
      className="glass-surface-strong min-h-11 rounded-full border px-4 text-xs font-bold text-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
      data-testid="preparation-action"
      onClick={onOpen}
      type="button"
    >
      준비 {completedCount}/{totalCount}
    </button>
  )
}

function Timeline({
  day,
  selectedItemId,
  routeStatus,
  onSelectItem,
  onPreviewAttachment,
}: {
  day: TripDay
  selectedItemId?: ItineraryItemId
  routeStatus: "loading" | "available" | "unavailable" | "error"
  onSelectItem: (itemId: ItineraryItemId) => void
  onPreviewAttachment: (attachment: AttachmentViewModel) => void
}) {
  const reduceMotion = useReducedMotion()

  return (
    <section aria-labelledby="timeline-heading">
      <div className="mb-5 flex items-end justify-between">
        <div>
          <p className="text-[10px] font-bold tracking-[0.2em] text-teal-800">TODAY'S THREAD</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950" id="timeline-heading">{day.label} · {dayDate(day)}</h2>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500">{day.items.length} stops</p>
          <p aria-live="polite" className="mt-1 text-[10px] font-semibold text-slate-500" data-testid="route-ux-status">{routeUxStatusLabel[routeStatus]}</p>
        </div>
      </div>
      <motion.ol animate={{ opacity: 1, y: 0 }} className="relative space-y-5" initial={reduceMotion ? false : { opacity: 0, y: 5 }} key={day.id} transition={{ duration: 0.18 }}>
        <div aria-hidden="true" className="absolute bottom-3 left-[5px] top-3 w-px bg-slate-200" />
        {day.items.map((item, index) => {
          const selected = item.id === selectedItemId
          const selectedIndex = selectedItemId ? day.items.findIndex((candidate) => candidate.id === selectedItemId) : -1
          const state = selected ? "selected" : selectedIndex > index ? "completed" : "default"
          const timelineItem = getTimelineItemViewModel(nagoya2026Trip, item, state)
          const attachments = getAttachmentViewModels(nagoya2026Trip, item)
          const reservation = getReservationViewModel(nagoya2026Trip, item)
          const reservationAttachments = getAttachmentViewModelsForIds(nagoya2026Trip, reservation?.attachmentIds)

          return (
          <li className={`relative grid grid-cols-[12px_minmax(0,1fr)] gap-3 ${timelineItem.state === "completed" ? "opacity-65" : ""}`} key={item.id}>
            <span aria-hidden="true" className={`relative z-10 mt-1.5 h-3 w-3 rounded-full ring-4 ring-[#eaf2ee] ${kindTone[item.kind]} ${timelineItem.state === "completed" ? "scale-75" : ""}`} />
            <div>
              <button
                aria-pressed={selected}
                className={`min-h-11 w-full rounded-xl px-2 py-1.5 text-left outline-none transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 ${selected ? "bg-teal-950/[0.07] shadow-[inset_0_0_0_1px_oklch(0.48_0.09_183_/_22%)]" : "hover:bg-slate-950/[0.035]"}`}
                data-state={timelineItem.state}
                onClick={() => onSelectItem(item.id)}
                type="button"
              >
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[10px] font-bold tracking-wide text-slate-500">
                  <span className="rounded-full bg-slate-950/[0.055] px-1.5 py-0.5 text-slate-600">{timelineItem.kindLabel}</span>
                  <span>{timelineItem.scheduleLabel}</span>
                  {timelineItem.hasReservation ? <span className="rounded-full bg-violet-950/[0.07] px-1.5 py-0.5 text-violet-800" data-testid={`timeline-reservation-indicator-${item.id}`}>{timelineItem.reservationLabel}</span> : null}
                  {timelineItem.attachmentCount > 0 ? <span className="rounded-full bg-teal-950/[0.07] px-1.5 py-0.5 text-teal-800" data-testid={`timeline-attachment-indicator-${item.id}`}>문서 {timelineItem.attachmentCount}</span> : null}
                </div>
                <p className="mt-1.5 text-[15px] font-medium leading-snug text-slate-900">{timelineItem.title}</p>
                {itemPlace(item) ? <p className="mt-1 text-xs text-slate-500">{itemPlace(item)}</p> : null}
              </button>
              <AttachmentActions attachments={attachments} onPreview={onPreviewAttachment} />
              {reservation ? <ReservationDetails attachments={reservationAttachments} onPreview={onPreviewAttachment} reservation={reservation} /> : null}
            </div>
          </li>
          )
        })}
      </motion.ol>
    </section>
  )
}

export function FinalDesignFoundation() {
  const [selectedDayId, setSelectedDayId] = useState(nagoya2026Trip.days[0].id)
  const [selectedItemId, setSelectedItemId] = useState<ItineraryItemId>()
  const [previewAttachment, setPreviewAttachment] = useState<AttachmentViewModel>()
  const [preparationOpen, setPreparationOpen] = useState(false)
  const todoModels = useMemo(() => getTodoViewModels(nagoya2026Trip), [])
  const [todoCompletion, setTodoCompletion] = useState<Record<string, boolean>>(
    () => Object.fromEntries(todoModels.map((todo) => [todo.id, todo.completed])),
  )
  const day = nagoya2026Trip.days.find((candidate) => candidate.id === selectedDayId) ?? nagoya2026Trip.days[0]
  const mapViewState = getMapDayViewState(nagoya2026Trip, day.id)
  const timelinePlaceFocus = useMemo(
    () => getTimelinePlaceFocusTarget(nagoya2026Trip, day.id, selectedItemId),
    [day.id, selectedItemId],
  )
  const timelineTransportFocus = useMemo(
    () => getTimelineTransportFocusTarget(nagoya2026Trip, day.id, selectedItemId),
    [day.id, selectedItemId],
  )
  const routeState = useSelectedDayRoutePolylines(nagoya2026Trip, day.id)
  const presentationTodos = todoModels.map((todo) => ({ ...todo, completed: todoCompletion[todo.id] ?? todo.completed }))
  const completedTodoCount = presentationTodos.filter((todo) => todo.completed).length

  return (
    <main className="min-h-svh bg-[#eaf2ee] text-slate-950">
      <div className="floating-day-navigation-content-clearance mx-auto max-w-lg px-4 pt-[calc(env(safe-area-inset-top)+1.25rem)]" data-testid="scrollable-trip-content">
        <header className="flex items-center justify-between gap-3 px-1 pb-4">
          <div><p className="text-[10px] font-bold tracking-[0.2em] text-teal-800">TRIP MODE · 2026</p><h1 className="mt-1 text-xl font-semibold tracking-tight">나고야 여행</h1></div>
          <span className="text-xs font-medium text-slate-500">9.16 — 9.20</span>
        </header>

        <section className="relative">
          <div aria-label="여행 지도" className="relative h-[clamp(18rem,33svh,20rem)] overflow-hidden rounded-[2rem] bg-[#bdd6ce] shadow-[0_20px_45px_oklch(0.28_0.05_178_/_18%)]" data-testid="map-foundation" role="region">
            {mapViewState ? <TravelMap focusTarget={timelinePlaceFocus} polylines={routeState.polylines} transportFocusTarget={timelineTransportFocus} viewState={mapViewState} /> : null}
          </div>
          <div className="absolute bottom-3 left-3 z-10"><NowPanel day={day} selectedItemId={selectedItemId} /></div>
        </section>

        <div className="px-2 pt-9"><Timeline day={day} onPreviewAttachment={setPreviewAttachment} onSelectItem={setSelectedItemId} routeStatus={routeState.status} selectedItemId={selectedItemId} /></div>
      </div>

      <nav aria-label="하단 탐색" className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+var(--floating-day-navigation-bottom-offset))] z-20 mx-auto max-w-lg px-3">
        <div className="floating-day-navigation-host">
          <BottomDayNavigation onSelect={(dayId) => {
            setSelectedDayId(dayId)
            setSelectedItemId(undefined)
          }} selectedDayId={selectedDayId} />
        </div>
      </nav>
      <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+var(--floating-day-navigation-bottom-offset)+var(--floating-day-navigation-height)+var(--floating-day-navigation-content-clearance))] z-20 mx-auto flex max-w-lg justify-end px-4">
        <PreparationAction completedCount={completedTodoCount} onOpen={() => setPreparationOpen(true)} totalCount={presentationTodos.length} />
      </div>
      {previewAttachment ? <AttachmentPreview attachment={previewAttachment} onClose={() => setPreviewAttachment(undefined)} /> : null}
      {preparationOpen ? <PreparationSheet onClose={() => setPreparationOpen(false)} onToggle={(todoId) => setTodoCompletion((current) => ({ ...current, [todoId]: !(current[todoId] ?? false) }))} todos={presentationTodos} /> : null}
    </main>
  )
}
