"use client";

import type { FormField } from "@/types/form";

type Props = {
  field: FormField;
  value: unknown;
  error?: string;
  onChange: (value: unknown) => void;
};

const control =
  "mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

export function DynamicField({ field, value, error, onChange }: Props) {
  const options = field.type === "yes_no" ? ["Yes", "No"] : field.options;

  // Determine appropriate input behaviour
  const inputMode =
    field.validation.format === "phone"
      ? "tel"
      : field.type === "number"
        ? "numeric"
        : field.type === "email"
          ? "email"
          : "text";

  const inputType = field.validation.format === "phone" ? "tel" : field.type;

  const errorClass = error
    ? "border-rose-500 focus:border-rose-500 focus:ring-rose-100"
    : "";

  return (
    <div>
      <label className="block text-sm font-semibold text-slate-800">
        {field.label}{" "}
        {field.required && <span className="text-rose-500">*</span>}
      </label>

      {/* Text, Email and Number */}
      {["text", "email", "number"].includes(field.type) && (
        <input
          className={`${control} ${errorClass}`}
          type={inputType}
          inputMode={inputMode}
          placeholder={field.placeholder}
          value={value === undefined ? "" : String(value)}
          min={field.validation.min}
          max={field.validation.max}
          minLength={field.validation.minLength}
          maxLength={field.validation.maxLength}
          onChange={(e) =>
            onChange(
              field.type === "number"
                ? e.target.value === ""
                  ? ""
                  : Number(e.target.value)
                : e.target.value,
            )
          }
          aria-invalid={!!error}
        />
      )}

      {/* Textarea */}
      {field.type === "textarea" && (
        <textarea
          className={`${control} ${errorClass}`}
          rows={4}
          placeholder={field.placeholder}
          value={String(value ?? "")}
          minLength={field.validation.minLength}
          maxLength={field.validation.maxLength}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
        />
      )}

      {/* Select */}
      {field.type === "select" && (
        <select
          className={`${control} ${errorClass}`}
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
        >
          <option value="">Select an option</option>

          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      )}

      {/* Radio and Yes/No */}
      {(field.type === "radio" || field.type === "yes_no") && (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {options.map((option) => (
            <label
              key={option}
              className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm transition ${
                error ? "border-rose-300" : "border-slate-200 hover:bg-slate-50"
              }`}
            >
              <input
                type="radio"
                name={field.id}
                checked={value === option}
                onChange={() => onChange(option)}
              />

              {option}
            </label>
          ))}
        </div>
      )}

      {/* Checkbox */}
      {field.type === "checkbox" && (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {options.map((option) => {
            const selected = Array.isArray(value) ? (value as string[]) : [];

            return (
              <label
                key={option}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm transition ${
                  error
                    ? "border-rose-300"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <input
                  type="checkbox"
                  checked={selected.includes(option)}
                  onChange={(e) =>
                    onChange(
                      e.target.checked
                        ? [...selected, option]
                        : selected.filter((v) => v !== option),
                    )
                  }
                />

                {option}
              </label>
            );
          })}
        </div>
      )}

      {/* Validation error */}
      {error && (
        <p className="mt-2 text-xs font-medium text-rose-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
