import type { Attachment, AttachmentId, ItineraryItem, Trip } from "@/domain/trip"

export type AttachmentAction = "preview-image" | "open-new-tab"

export interface AttachmentViewModel {
  id: string
  title: string
  action: AttachmentAction
  href: string
}

function isImageAttachment(attachment: Attachment) {
  return attachment.source === "project-asset"
    && (attachment.kind === "image" || attachment.kind === "qr-code" || attachment.mimeType?.startsWith("image/"))
}

function projectAssetHref(path: string) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`
}

/**
 * Resolves only registry-backed attachments referenced by a Timeline item.
 * Missing IDs are skipped rather than turned into a guessed file path.
 */
export function getAttachmentViewModelsForIds(trip: Trip, attachmentIds: AttachmentId[] | undefined): AttachmentViewModel[] {
  const attachmentsById = new Map(trip.attachments.map((attachment) => [attachment.id, attachment]))

  return (attachmentIds ?? []).flatMap((attachmentId) => {
    const attachment = attachmentsById.get(attachmentId)
    if (!attachment) {
      return []
    }

    const href = attachment.source === "project-asset" ? projectAssetHref(attachment.path) : attachment.url

    return [{
      id: attachment.id,
      title: attachment.title,
      href,
      action: isImageAttachment(attachment) ? "preview-image" : "open-new-tab" as const,
    }]
  })
}

export function getAttachmentViewModels(trip: Trip, item: ItineraryItem): AttachmentViewModel[] {
  return getAttachmentViewModelsForIds(trip, item.attachmentIds)
}
