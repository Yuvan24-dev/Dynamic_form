"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import type { FormMetadata, FormField } from "@/types/form";
import { fieldTypes } from "@/types/form";

export function FormEditor({
  formId,
  initialMetadata,
  initialStatus,
}: {
  formId: string;
  initialMetadata: FormMetadata;
  initialStatus: string;
}) {
  const [metadata, setMetadata] = useState<FormMetadata>(initialMetadata);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(initialStatus);
  const router = useRouter();

  function updateField(id: string, patch: Partial<FormField>) {
    setMetadata((current) => ({
      ...current,
      fields: current.fields.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    }));
  }
  function addField() {
    const id = `field_${crypto.randomUUID()}`;
    setMetadata((current) => ({
      ...current,
      fields: [
        ...current.fields,
        {
          id,
          name: `question${current.fields.length + 1}`,
          label: "New question",
          type: "text",
          placeholder: "",
          required: false,
          options: [],
          validation: {},
        },
      ],
    }));
  }
  function removeField(id: string) {
    setMetadata((current) => ({
      ...current,
      fields: current.fields.filter((f) => f.id !== id),
    }));
  }
  function moveField(index: number, direction: -1 | 1) {
    setMetadata((current) => {
      const fields = [...current.fields];
      const target = index + direction;
      if (target < 0 || target >= fields.length) return current;
      [fields[index], fields[target]] = [fields[target], fields[index]];
      return { ...current, fields };
    });
  }

  async function save(publish = false) {
    setSaving(true);
    try {
      const response = await fetch(`/api/forms/${formId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ metadata, publish }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to save form.");

      setStatus(data.status);
      toast.success(publish ? "Form published successfully!" : "Draft saved.");

      if (publish) {
        if (data.publicUrl) {
          await navigator.clipboard.writeText(data.publicUrl).catch(() => {});
          toast.success("Public URL copied to clipboard.");
        }

        // Redirect admin to dashboard after successful publishing
        router.replace("/");
        return;
      }

      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <label className="text-sm font-semibold">Form title</label>
        <input
          value={metadata.form.title}
          onChange={(e) =>
            setMetadata((m) => ({
              ...m,
              form: { ...m.form, title: e.target.value },
            }))
          }
          className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5"
        />
        <label className="mt-4 block text-sm font-semibold">Description</label>
        <textarea
          value={metadata.form.description}
          onChange={(e) =>
            setMetadata((m) => ({
              ...m,
              form: { ...m.form, description: e.target.value },
            }))
          }
          rows={2}
          className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5"
        />
        <label className="mt-4 block text-sm font-semibold">
          Questions per page
        </label>
        <select
          value={metadata.settings.questionsPerPage}
          onChange={(e) =>
            setMetadata((m) => ({
              ...m,
              settings: {
                questionsPerPage: Number(e.target.value) as 1 | 2 | 5 | 10,
              },
            }))
          }
          className="mt-2 rounded-lg border border-slate-300 px-3 py-2"
        >
          {[1, 2, 5, 10].map((n) => (
            <option key={n} value={n}>
              {n} per page
            </option>
          ))}
        </select>
      </section>

      {metadata.fields.map((field, index) => (
        <section
          key={field.id}
          className="rounded-xl border border-slate-200 bg-white p-5"
        >
          <div className="mb-4 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-400">
              Question {index + 1}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => moveField(index, -1)}
                className="text-xs text-slate-500"
              >
                ↑
              </button>
              <button
                onClick={() => moveField(index, 1)}
                className="text-xs text-slate-500"
              >
                ↓
              </button>
              <button
                onClick={() => removeField(field.id)}
                className="text-xs font-semibold text-rose-600"
              >
                Delete
              </button>
            </div>
          </div>
          <label className="text-xs font-semibold text-slate-500">
            Question label
          </label>
          <input
            value={field.label}
            onChange={(e) => updateField(field.id, { label: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
          />
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-500">
                Field type
              </label>
              <select
                value={field.type}
                onChange={(e) =>
                  updateField(field.id, {
                    type: e.target.value as FormField["type"],
                    options: ["radio", "checkbox", "select"].includes(
                      e.target.value,
                    )
                      ? field.options
                      : [],
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              >
                {fieldTypes.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500">
                Placeholder
              </label>
              <input
                value={field.placeholder}
                onChange={(e) =>
                  updateField(field.id, { placeholder: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>
          </div>
          {["radio", "checkbox", "select"].includes(field.type) && (
            <div className="mt-4">
              <label className="text-xs font-semibold text-slate-500">
                Options (one per line)
              </label>
              <textarea
                rows={3}
                value={field.options.join("\n")}
                onChange={(e) =>
                  updateField(field.id, {
                    options: e.target.value
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>
          )}
          <label className="mt-4 inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={field.required}
              onChange={(e) =>
                updateField(field.id, { required: e.target.checked })
              }
            />{" "}
            Required question
          </label>
        </section>
      ))}
      <button
        onClick={addField}
        className="rounded-lg border border-dashed border-indigo-300 bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-700"
      >
        + Add question
      </button>
      <div className="sticky bottom-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur">
        <span className="text-xs text-slate-500">
          Status: <strong className="capitalize">{status}</strong>
        </span>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/preview/${formId}`}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold"
          >
            Preview
          </Link>
          <button
            disabled={saving}
            onClick={() => save(false)}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save draft"}
          </button>
          <button
            disabled={saving}
            onClick={() => save(true)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {saving ? "Publishing..." : "Publish form"}
          </button>
        </div>
      </div>
    </div>
  );
}
