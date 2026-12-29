import { z } from "zod";
import { MAX_ATTACHMENTS } from "@/domain/attachments";
import { isPlausibleCoordinates } from "@/domain/geo";
import { ISSUE_CATEGORIES, ISSUE_STATUSES } from "@/domain/issue";

const coordinateMessage = "Set the location with GPS or enter coordinates.";

export const createIssueSchema = z
  .object({
    category: z.enum(ISSUE_CATEGORIES, { errorMap: () => ({ message: "Choose a category." }) }),
    title: z
      .string()
      .trim()
      .min(5, "Use at least 5 characters.")
      .max(140, "Use 140 characters or fewer."),
    description: z
      .string()
      .trim()
      .min(10, "Describe the problem in at least 10 characters.")
      .max(4000, "Use 4000 characters or fewer."),
    address: z
      .string()
      .trim()
      .min(5, "Enter the address or a nearby landmark.")
      .max(300, "Use 300 characters or fewer."),
    latitude: z.number({ required_error: coordinateMessage, invalid_type_error: coordinateMessage }),
    longitude: z.number({ required_error: coordinateMessage, invalid_type_error: coordinateMessage }),
    attachmentIds: z
      .array(z.string().regex(/^[a-f0-9]{24}$/, "Invalid photo reference."))
      .max(MAX_ATTACHMENTS, `Attach up to ${MAX_ATTACHMENTS} photos.`)
      .default([]),
  })
  .refine((value) => isPlausibleCoordinates({ latitude: value.latitude, longitude: value.longitude }), {
    path: ["latitude"],
    message: "That location is not valid. Check the coordinates.",
  });

export type CreateIssueInput = z.infer<typeof createIssueSchema>;

/** Form and query-string values arrive as strings; blanks mean "not set". */
const blankToUndefined = (value: unknown) => (value === "" || value === null ? undefined : value);

export const listIssuesSchema = z.object({
  page: z.preprocess(blankToUndefined, z.coerce.number().int().min(1).max(10_000).default(1)),
  pageSize: z.preprocess(blankToUndefined, z.coerce.number().int().min(5).max(50).default(10)),
  status: z.preprocess(blankToUndefined, z.enum(ISSUE_STATUSES).optional()),
  category: z.preprocess(blankToUndefined, z.enum(ISSUE_CATEGORIES).optional()),
  q: z.preprocess(blankToUndefined, z.string().trim().max(100).optional()),
  sort: z.preprocess(blankToUndefined, z.enum(["newest", "oldest"]).default("newest")),
});

export type ListIssuesQuery = z.infer<typeof listIssuesSchema>;

export const nearbyQuerySchema = z.object({
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  category: z.enum(ISSUE_CATEGORIES),
});
