/** Workshop validation shared by client + server. Strict: rejects unknown fields. */
import { z } from "zod";

type MediaType = "image" | "video";

function validateMedia(media: string | undefined, mediaType: MediaType | undefined, ctx: z.RefinementCtx) {
  if (media === undefined && mediaType === undefined) return;
  if (media === undefined || mediaType === undefined) {
    ctx.addIssue({ code: "custom", path: ["media"], message: "Choose an image or video." });
    return;
  }

  const isImage = /^data:image\/(png|jpe?g|webp|gif);base64,/.test(media);
  const isVideo = /^data:video\/(mp4|webm);base64,/.test(media);
  if (mediaType === "image") {
    if (!isImage) {
      ctx.addIssue({ code: "custom", path: ["media"], message: "Upload a PNG, JPG, WEBP or GIF image." });
    } else if (media.length > 4_500_000) {
      ctx.addIssue({ code: "custom", path: ["media"], message: "Image too large — keep it under 3 MB." });
    }
  } else if (!isVideo) {
    ctx.addIssue({ code: "custom", path: ["media"], message: "Upload an MP4 or WEBM video." });
  } else if (media.length > 11_200_000) {
    ctx.addIssue({ code: "custom", path: ["media"], message: "Video too large — keep it under 8 MB." });
  }
}

const workshopObjectSchema = z
  .object({
    // Inner spaces collapsed so "AI  Film" and "AI Film" count as the same title.
    title: z
      .string()
      .trim()
      .min(3, "Enter a title (min 3 characters).")
      .max(140)
      .transform((v) => v.replace(/\s+/g, " ")),
    description: z.string().trim().min(10, "Enter a description (min 10 characters).").max(3000),
    // Blank date / location means "to be announced".
    date: z.preprocess((v) => (v === "" || v === undefined ? null : v), z.coerce.date<Date>("Pick a valid date.").nullable()),
    // Free text, optional: "10:00 AM – 1:00 PM". Blank means "to be announced".
    time: z.string().trim().max(60, "Keep the time under 60 characters.").default(""),
    location: z
      .string()
      .trim()
      .max(200)
      .refine((v) => v === "" || v.length >= 2, "Enter a location.")
      .default(""),
    media: z.string().max(11_200_000, "Media file is too large."),
    mediaType: z.enum(["image", "video"]),
  })
  .strict();

export const workshopSchema = workshopObjectSchema.superRefine((data, ctx) => {
  validateMedia(data.media, data.mediaType, ctx);
});

/** Editing: leaving out both media fields keeps the one already stored. */
export const workshopUpdateSchema = workshopObjectSchema
  .partial({ media: true, mediaType: true })
  .superRefine((data, ctx) => {
    validateMedia(data.media, data.mediaType, ctx);
  });

export type WorkshopInput = z.infer<typeof workshopSchema>;