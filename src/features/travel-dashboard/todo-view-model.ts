import type { ItineraryItemId, TodoId, Trip } from "@/domain/trip"

export interface TodoViewModel {
  id: TodoId
  title: string
  completed: boolean
  dueDate?: string
  relatedItineraryItem?: {
    id: ItineraryItemId
    title: string
  }
}

/** Converts Trip Todo registry data into presentation data without mutating it. */
export function getTodoViewModels(trip: Trip): TodoViewModel[] {
  const itineraryById = new Map(
    trip.days.flatMap((day) => day.items.map((item) => [item.id, item] as const)),
  )

  return trip.todos.map((todo) => {
    const relatedItem = todo.relatedItineraryItemId ? itineraryById.get(todo.relatedItineraryItemId) : undefined

    return {
      id: todo.id,
      title: todo.title,
      completed: todo.completed,
      dueDate: todo.dueDate,
      relatedItineraryItem: relatedItem ? { id: relatedItem.id, title: relatedItem.title } : undefined,
    }
  })
}
