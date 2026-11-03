"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { FormMetadata, FormMode } from "@/types/form";
import { DynamicField } from "@/components/dynamic-field";
import { validateField } from "@/lib/field-validation";

type Props = {
  metadata: FormMetadata;
  mode: FormMode;
  onSubmit?: (
    answers: { fieldId: string; value: unknown }[],
  ) => Promise<void> | void;
};

export function DynamicForm({ metadata, mode, onSubmit }: Props) {
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [page, setPage] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const perPage = metadata.settings.questionsPerPage;

  const totalPages = Math.max(1, Math.ceil(metadata.fields.length / perPage));

  const visibleFields = useMemo(
    () => metadata.fields.slice(page * perPage, (page + 1) * perPage),
    [metadata.fields, page, perPage],
  );

  function update(id: string, value: unknown) {
    setAnswers((current) => ({
      ...current,
      [id]: value,
    }));

    setErrors((current) => ({
      ...current,
      [id]: "",
    }));
  }

  function validateCurrentPage() {
    const nextErrors: Record<string, string> = {};

    for (const field of visibleFields) {
      const error = validateField(answers[field.id], field);

      if (error) {
        nextErrors[field.id] = error;
      }
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      const firstErrorField = visibleFields.find(
        (field) => nextErrors[field.id],
      );

      if (firstErrorField) {
        toast.error(
          `${firstErrorField.label}: ${nextErrors[firstErrorField.id]}`,
        );
      }

      return false;
    }

    return true;
  }

  async function next() {
    if (isSubmitting) return;

    if (!validateCurrentPage()) return;

    if (page < totalPages - 1) {
      setPage((current) => current + 1);
      return;
    }

    if (mode === "submission" && onSubmit) {
      try {
        setIsSubmitting(true);

        const all = metadata.fields.map((field) => ({
          fieldId: field.id,
          value: answers[field.id] ?? "",
        }));

        await onSubmit(all);
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to submit your response.",
        );
      } finally {
        setIsSubmitting(false);
      }
    }
  }

  const progress = ((page + 1) / totalPages) * 100;

  return (
    <section className="w-full">
      <div className="mb-7">
        <div className="mb-2 flex justify-between text-xs text-slate-500">
          <span>
            Page {page + 1} of {totalPages}
          </span>

          <span>{Math.round(progress)}% complete</span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="space-y-6">
        {visibleFields.map((field) => (
          <DynamicField
            key={field.id}
            field={field}
            value={answers[field.id]}
            error={errors[field.id]}
            onChange={(value) => update(field.id, value)}
          />
        ))}
      </div>

      <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5">
        <button
          type="button"
          disabled={page === 0 || isSubmitting}
          onClick={() => setPage((current) => current - 1)}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium disabled:opacity-40"
        >
          Previous
        </button>
        <button
          type="button"
          onClick={() => {
            if (mode === "preview" && page === totalPages - 1) {
              window.location.href = "/";
              return;
            }

            next();
          }}
          disabled={isSubmitting}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting
            ? "Submitting..."
            : page === totalPages - 1
              ? mode === "preview"
                ? "Finish preview"
                : "Submit form"
              : "Next"}
        </button>
      </div>

      {mode === "preview" && (
        <p className="mt-4 text-center text-xs text-slate-400">
          Preview mode — responses will not be submitted.
        </p>
      )}
    </section>
  );
}
