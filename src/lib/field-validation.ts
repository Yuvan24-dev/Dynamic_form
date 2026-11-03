import type { FormField } from "@/types/form";

export function validateField(
  value: unknown,
  field: FormField,
): string | undefined {
  const empty =
    value === undefined ||
    value === null ||
    value === "" ||
    (Array.isArray(value) && value.length === 0);

  if (field.required && empty) {
    return "This field is required.";
  }

  if (empty) return undefined;

  const customMessage = field.validation.message;

  // Identify name fields using metadata or their labels.
  const isNameField =
    field.validation.format === "name" ||
    (field.type === "text" &&
      /\b(name|full name|first name|last name)\b/i.test(field.label));

  // Name validation: reject numbers and special characters.
  if (isNameField) {
    const nameRegex = /^[\p{L}\p{M}][\p{L}\p{M}\s.'’-]*$/u;

    if (typeof value !== "string" || !nameRegex.test(value.trim())) {
      return (
        customMessage || "Please enter a valid name. Numbers are not allowed."
      );
    }
  }

  // Email validation.
  if (field.type === "email" || field.validation.format === "email") {
    if (
      typeof value !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
    ) {
      return customMessage || "Please enter a valid email address.";
    }
  }

  // Phone validation.
  if (field.validation.format === "phone") {
    if (typeof value !== "string") {
      return customMessage || "Please enter a valid phone number.";
    }

    const phoneRegex = /^\+?[0-9\s().-]+$/;
    const digitCount = value.replace(/\D/g, "").length;

    if (!phoneRegex.test(value.trim()) || digitCount < 7 || digitCount > 15) {
      return customMessage || "Please enter a valid phone number.";
    }
  }

  // String length validation.
  if (typeof value === "string") {
    const trimmed = value.trim();

    if (
      field.validation.minLength !== undefined &&
      trimmed.length < field.validation.minLength
    ) {
      return `Enter at least ${field.validation.minLength} characters.`;
    }

    if (
      field.validation.maxLength !== undefined &&
      trimmed.length > field.validation.maxLength
    ) {
      return `Enter no more than ${field.validation.maxLength} characters.`;
    }
  }

  // Number validation.
  if (field.type === "number") {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      return "Please enter a valid number.";
    }

    if (field.validation.min !== undefined && value < field.validation.min) {
      return `Value must be at least ${field.validation.min}.`;
    }

    if (field.validation.max !== undefined && value > field.validation.max) {
      return `Value must not exceed ${field.validation.max}.`;
    }
  }

  return undefined;
}
