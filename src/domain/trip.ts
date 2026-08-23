export type TripId = string
export type TripDayId = string
export type ItineraryItemId = string
export type PlaceId = string
export type ReservationId = string
export type AttachmentId = string
export type TodoId = string

export type ISODate = string
export type ISODateTime = string
export type IanaTimeZone = "Asia/Tokyo" | (string & {})

export interface Coordinate {
  latitude: number
  longitude: number
}

export interface Trip {
  id: TripId
  name: string
  destinationName: string
  timezone: IanaTimeZone
  startDate: ISODate
  endDate: ISODate
  days: TripDay[]
  places: Place[]
  reservations: Reservation[]
  attachments: Attachment[]
  todos: Todo[]
}

export interface TripDay {
  id: TripDayId
  date: ISODate
  label?: string
  items: ItineraryItem[]
}

export type ItemSchedule = TimedSchedule | DateOnlySchedule | UnscheduledSchedule

export interface TimedSchedule {
  kind: "timed"
  startsAt: ISODateTime
  endsAt?: ISODateTime
}

export interface DateOnlySchedule {
  kind: "date-only"
}

export interface UnscheduledSchedule {
  kind: "unscheduled"
  timeNote?: string
}

export interface ItineraryItemBase {
  id: ItineraryItemId
  title: string
  schedule: ItemSchedule
  notes?: string
  reservationId?: ReservationId
  attachmentIds?: AttachmentId[]
}

export interface FlightItem extends ItineraryItemBase {
  kind: "flight"
  flight: Flight
}

export interface AccommodationItem extends ItineraryItemBase {
  kind: "accommodation"
  accommodation: Accommodation
}

export interface TransportItem extends ItineraryItemBase {
  kind: "transport"
  transport: Transport
}

export interface PlaceItem extends ItineraryItemBase {
  kind: "place"
  placeId: PlaceId
}

export interface MealItem extends ItineraryItemBase {
  kind: "meal"
  mealType?: "breakfast" | "lunch" | "dinner" | "snack" | "cafe"
  placeId?: PlaceId
}

export interface ActivityItem extends ItineraryItemBase {
  kind: "activity"
  activityType?: "sightseeing" | "shopping" | "trekking" | "market" | "experience"
  placeId?: PlaceId
}

export interface FreeTimeItem extends ItineraryItemBase {
  kind: "free-time"
  placeId?: PlaceId
}

export type ItineraryItem =
  | FlightItem
  | AccommodationItem
  | TransportItem
  | PlaceItem
  | MealItem
  | ActivityItem
  | FreeTimeItem

export interface Place {
  id: PlaceId
  name: string
  category:
    | "airport"
    | "station"
    | "accommodation"
    | "restaurant"
    | "cafe"
    | "attraction"
    | "shop"
    | "market"
    | "other"
  address?: string
  coordinate?: Coordinate
  googleMapsUrl?: string
  notes?: string
}

export interface Flight {
  airline: string
  flightNumber?: string
  departureAirport: Airport
  arrivalAirport: Airport
}

export interface Airport {
  name: string
  iataCode?: string
  placeId?: PlaceId
}

export interface Accommodation {
  name: string
  placeId: PlaceId
  checkIn: ISODateTime | ISODate
  checkOut: ISODateTime | ISODate
  checkInNote?: string
  checkOutNote?: string
}

export interface Transport {
  mode?: "walk" | "train" | "subway" | "bus" | "taxi" | "car" | "ferry" | "other"
  operator?: string
  serviceName?: string
  fromPlaceId: PlaceId
  toPlaceId: PlaceId
  estimatedDurationMinutes?: number
  estimatedCost?: Money
  googleMapsUrl?: string
  reservationRequired?: boolean
}

export interface Money {
  amount: number
  currency: "JPY" | "KRW" | "USD" | (string & {})
}

export interface Reservation {
  id: ReservationId
  status: "planned" | "requested" | "confirmed" | "cancelled"
  referenceNumber?: string
  providerName?: string
  providerUrl?: string
  notes?: string
  attachmentIds?: AttachmentId[]
}

export type Attachment = ProjectAssetAttachment | ExternalLinkAttachment

export interface AttachmentBase {
  id: AttachmentId
  title: string
  notes?: string
}

export interface ProjectAssetAttachment extends AttachmentBase {
  source: "project-asset"
  kind: "image" | "pdf" | "ticket" | "reservation-confirmation" | "qr-code"
  path: `/${string}`
  mimeType?: string
}

export interface ExternalLinkAttachment extends AttachmentBase {
  source: "external-link"
  kind: "external-link"
  url: string
}

export interface Todo {
  id: TodoId
  title: string
  completed: boolean
  dueDate?: ISODate
  relatedItineraryItemId?: ItineraryItemId
  notes?: string
}
