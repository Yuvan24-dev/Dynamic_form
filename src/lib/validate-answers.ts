import type { FormMetadata } from "@/types/form";
import { validateField } from "@/lib/field-validation";

export function validateAnswers(
  metadata: FormMetadata,
  answers: unknown,
): string | undefined {
  if (!Array.isArray(answers)) {
    return "Invalid form submission.";
  }

  const answerMap = new Map<string, unknown>();

  for (const answer of answers) {
    if (
      !answer ||
      typeof answer !== "object" ||
      !("fieldId" in answer) ||
      typeof answer.fieldId !== "string" ||
      !("value" in answer)
    ) {
      return "Invalid answer format.";
    }

    if (answerMap.has(answer.fieldId)) {
      return "Duplicate form field answer.";
    }

    answerMap.set(answer.fieldId, answer.value);
  }

  // Reject unknown field IDs.
  for (const fieldId of answerMap.keys()) {
    if (!metadata.fields.some((field) => field.id === fieldId)) {
      return "Invalid form field.";
    }
  }

  for (const field of metadata.fields) {
    const value = answerMap.get(field.id);

    const empty =
      value === undefined ||
      value === null ||
      value === "" ||
      (Array.isArray(value) && value.length === 0);

    // Check required fields first.
    if (field.required && empty) {
      return `${field.label}: This field is required.`;
    }

    if (empty) continue;

    // Validate value types.
    if (field.type === "number") {
      if (typeof value !== "number" || !Number.isFinite(value)) {
        return `${field.label} must be a valid number.`;
      }
    }

    if (
      ["text", "email", "textarea", "select", "radio", "yes_no"].includes(
        field.type,
      ) &&
      typeof value !== "string"
    ) {
      return `${field.label} has an invalid value.`;
    }

    if (field.type === "checkbox") {
      if (
        !Array.isArray(value) ||
        !value.every((item) => typeof item === "string")
      ) {
        return `${field.label} has an invalid selection.`;
      }
    }

    // Validate allowed options.
    const allowedOptions =
      field.type === "yes_no" ? ["Yes", "No"] : field.options;

    if (
      ["select", "radio", "yes_no"].includes(field.type) &&
      !allowedOptions.includes(value as string)
    ) {
      return `Please select a valid option for ${field.label}.`;
    }

    if (
      field.type === "checkbox" &&
      Array.isArray(value) &&
      !value.every((item) => allowedOptions.includes(item))
    ) {
      return `Please select valid options for ${field.label}.`;
    }

    // Apply shared validation rules.
    const error = validateField(value, field);

    if (error) {
      return `${field.label}: ${error}`;
    }
  }

  return undefined;
}
