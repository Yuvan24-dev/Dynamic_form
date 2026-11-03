"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { FormMetadata } from "@/types/form";
import { DynamicForm } from "@/components/dynamic-form";

export function PublicFormClient({
  formId,
  metadata,
}: {
  formId: string;
  metadata: FormMetadata;
}) {
  const [submitted, setSubmitted] = useState(false);

  async function submit(answers: { fieldId: string; value: unknown }[]) {
    const response = await fetch(`/api/forms/${formId}/responses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ answers }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to submit your response.");
    }

    toast.success("Your response has been submitted successfully!");

    setSubmitted(true);
  }

  // Final screen after successful submission
  if (submitted) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
          <svg
            className="h-8 w-8 text-emerald-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>

        <h2 className="mt-6 text-2xl font-bold text-slate-900">
          Form Submitted Successfully!
        </h2>

        <p className="mt-3 text-sm leading-6 text-slate-600">
          Thank you for submitting your response. Your information has been
          received successfully.
        </p>

        <button
          type="button"
          onClick={() => window.close()}
          className="mt-8 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          Close Page
        </button>

        <p className="mt-4 text-xs text-slate-400">
          You can now close this page.
        </p>
      </div>
    );
  }

  return (
    <DynamicForm metadata={metadata} mode="submission" onSubmit={submit} />
  );
}
