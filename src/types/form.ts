import { z } from "zod";

export const fieldTypes = [
  "text",
  "email",
  "number",
  "textarea",
  "radio",
  "checkbox",
  "select",
  "yes_no",
] as const;

export const fieldSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  label: z.string().min(1),
  type: z.enum(fieldTypes),
  placeholder: z.string().default(""),
  required: z.boolean().default(false),
  options: z.array(z.string()).default([]),
  validation: z
    .object({
      minLength: z.number().optional(),
      maxLength: z.number().optional(),
      min: z.number().optional(),
      max: z.number().optional(),
      format: z.enum(["email", "name", "phone"]).optional(),
      message: z.string().optional(),
    })
    .default({}),
});

export const formMetadataSchema = z.object({
  form: z.object({
    title: z.string().min(1),
    description: z.string().default(""),
  }),
  settings: z.object({
    questionsPerPage: z
      .union([z.literal(1), z.literal(2), z.literal(5), z.literal(10)])
      .default(5),
  }),
  fields: z.array(fieldSchema).min(1),
});

export type FormField = z.infer<typeof fieldSchema>;
export type FormMetadata = z.infer<typeof formMetadataSchema>;
export type FormMode = "preview" | "submission";
