"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, ListChecks, Plus, Sparkles, Trash2, WandSparkles } from "lucide-react";
import { fieldTypes, type FormField, type FormMetadata } from "@/types/form";

type CreationMode = "simple" | "advanced";
type ManualQuestion = {
  id: string;
  label: string;
  type: FormField["type"];
  required: boolean;
  placeholder: string;
  optionsText: string;
};

function newQuestion(): ManualQuestion {
  return {
    id: crypto.randomUUID(),
    label: "",
    type: "text",
    required: false,
    placeholder: "",
    optionsText: "",
  };
}

function createFieldName(label: string, index: number, usedNames: Set<string>) {
  const base = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((word, wordIndex) => wordIndex === 0 ? word : word[0].toUpperCase() + word.slice(1))
    .join("") || `question${index + 1}`;

  let name = base;
  let suffix = 2;
  while (usedNames.has(name)) name = `${base}${suffix++}`;
  usedNames.add(name);
  return name;
}

export default function CreatePage() {
  const router = useRouter();
  const [mode, setMode] = useState<CreationMode>("simple");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState("");
  const [manualQuestions, setManualQuestions] = useState<ManualQuestion[]>([newQuestion()]);
  const [loading, setLoading] = useState(false);

  const completedManualQuestions = useMemo(
    () => manualQuestions.filter((question) => question.label.trim()).length,
    [manualQuestions],
  );

  function updateQuestion(id: string, patch: Partial<ManualQuestion>) {
    setManualQuestions((current) => current.map((question) =>
      question.id === id ? { ...question, ...patch } : question,
    ));
  }

  function removeQuestion(id: string) {
    setManualQuestions((current) => {
      const remaining = current.filter((question) => question.id !== id);
      return remaining.length ? remaining : [newQuestion()];
    });
  }

  async function saveForm(metadata: FormMetadata) {
    const response = await fetch("/api/forms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ metadata }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not save the form.");
    toast.success("Your form structure is ready.");
    router.push(`/builder/${data.formId}`);
  }

  async function generateWithAI() {
    if (!questions.trim()) {
      toast.error("Enter at least one question.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, questions }),
        signal: AbortSignal.timeout(70_000),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not generate the form.");
      await saveForm(data.metadata as FormMetadata);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went wrong.";
      toast.error(message.includes("Timeout") ? "The AI request took too long. Please try again." : message);
    } finally {
      setLoading(false);
    }
  }

  async function createManually() {
    const validQuestions = manualQuestions.filter((question) => question.label.trim());
    if (!validQuestions.length) {
      toast.error("Add at least one question.");
      return;
    }

    const usedNames = new Set<string>();
    const fields: FormField[] = validQuestions.map((question, index) => {
      const hasOptions = ["radio", "checkbox", "select"].includes(question.type);
      const options = hasOptions
        ? question.optionsText.split("\n").map((option) => option.trim()).filter(Boolean)
        : [];

      return {
        id: question.id,
        name: createFieldName(question.label, index, usedNames),
        label: question.label.trim(),
        type: question.type,
        placeholder: question.placeholder.trim(),
        required: question.required,
        options,
        validation: question.type === "email" ? { format: "email" } : {},
      };
    });

    const invalidOptionsField = fields.find((field) =>
      ["radio", "checkbox", "select"].includes(field.type) && field.options.length === 0,
    );
    if (invalidOptionsField) {
      toast.error(`Add at least one answer choice for: ${invalidOptionsField.label}`);
      return;
    }

    const metadata: FormMetadata = {
      form: {
        title: title.trim() || "Untitled Form",
        description: description.trim(),
      },
      settings: { questionsPerPage: 5 },
      fields,
    };

    setLoading(true);
    try {
      await saveForm(metadata);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not create the form.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-5 py-10">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-500 transition hover:text-slate-900">
        <ArrowLeft size={16} /> Dashboard
      </Link>

      <header className="mt-9">
        <p className="text-sm font-bold tracking-wide text-indigo-600">NEW FORM</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Create a form your way</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Write your questions naturally and let AI choose suitable answer fields, or configure each question yourself.
        </p>
      </header>

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMode("simple")}
            className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition ${mode === "simple" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-50"}`}
          >
            <WandSparkles size={17} /> Simple Mode
            <span className={`rounded-full px-2 py-0.5 text-[10px] ${mode === "simple" ? "bg-white/20 text-white" : "bg-indigo-50 text-indigo-700"}`}>AI</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("advanced")}
            className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition ${mode === "advanced" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-50"}`}
          >
            <ListChecks size={17} /> Advanced Mode
          </button>
        </div>
      </section>

      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <label htmlFor="form-title" className="text-sm font-semibold text-slate-800">Form title</label>
          <input
            id="form-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Candidate Assessment Form"
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div className="mt-5">
          <label htmlFor="form-description" className="text-sm font-semibold text-slate-800">
            Description <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <textarea
            id="form-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={2}
            placeholder="Briefly explain what this form is for."
            className="mt-2 w-full resize-y rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        {mode === "simple" ? (
          <div className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="natural-questions" className="text-sm font-semibold text-slate-800">Your questions</label>
              <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">AI detects answer fields</span>
            </div>
            <textarea
              id="natural-questions"
              value={questions}
              onChange={(event) => setQuestions(event.target.value)}
              rows={12}
              placeholder={`What is your full name?\nWhat is your email address?\nHow many years of experience do you have?\nWhich role are you applying for? Options: Frontend Developer, Backend Developer, Full Stack Developer\nWhich programming languages do you know? Options: JavaScript, TypeScript, Python (select all that apply)\nDescribe a project you have worked on.`}
              className="mt-2 w-full resize-y rounded-lg border border-slate-300 px-3 py-3 text-sm leading-7 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            <div className="mt-3 rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-600">
              <p className="font-semibold text-slate-800">Just write the questions and any answer choices.</p>
              <p className="mt-1">
                You do not need to choose text, dropdown, radio, checkbox, or other field settings here. AI will infer the suitable answer field. If respondents can choose more than one option, mention that in the question. You can review and change the generated fields in the next step.
              </p>
            </div>
            <button
              type="button"
              onClick={generateWithAI}
              disabled={loading}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Sparkles size={17} /> {loading ? "Generating your form..." : "Generate form with AI"}
            </button>
          </div>
        ) : (
          <div className="mt-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Add questions manually</h2>
                <p className="mt-1 text-xs text-slate-500">Choose the answer field and settings for each question.</p>
              </div>
              <span className="text-xs text-slate-500">{completedManualQuestions} question(s)</span>
            </div>

            <div className="space-y-4">
              {manualQuestions.map((question, index) => {
                const hasOptions = ["radio", "checkbox", "select"].includes(question.type);
                return (
                  <article key={question.id} className="rounded-xl border border-slate-200 p-4">
                    <div className="mb-4 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wide text-slate-400">Question {index + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeQuestion(question.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>

                    <label className="text-xs font-semibold text-slate-600">Question</label>
                    <input
                      value={question.label}
                      onChange={(event) => updateQuestion(question.id, { label: event.target.value })}
                      placeholder="Enter your question"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                    />

                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="text-xs font-semibold text-slate-600">Answer field</label>
                        <select
                          value={question.type}
                          onChange={(event) => updateQuestion(question.id, { type: event.target.value as FormField["type"] })}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
                        >
                          {fieldTypes.map((type) => <option key={type} value={type}>{type.replace("_", " ")}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-600">Placeholder</label>
                        <input
                          value={question.placeholder}
                          onChange={(event) => updateQuestion(question.id, { placeholder: event.target.value })}
                          placeholder="Optional hint for respondents"
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                        />
                      </div>
                    </div>

                    {hasOptions && (
                      <div className="mt-4">
                        <label className="text-xs font-semibold text-slate-600">Answer choices (one per line)</label>
                        <textarea
                          rows={3}
                          value={question.optionsText}
                          onChange={(event) => updateQuestion(question.id, { optionsText: event.target.value })}
                          placeholder={"Option 1\nOption 2\nOption 3"}
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm leading-6"
                        />
                      </div>
                    )}

                    <label className="mt-4 inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                      <input
                        type="checkbox"
                        checked={question.required}
                        onChange={(event) => updateQuestion(question.id, { required: event.target.checked })}
                        className="size-4 rounded border-slate-300 accent-indigo-600"
                      />
                      Required question
                    </label>
                  </article>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setManualQuestions((current) => [...current, newQuestion()])}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-indigo-300 bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
            >
              <Plus size={16} /> Add another question
            </button>
            <button
              type="button"
              onClick={createManually}
              disabled={loading}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating your form..." : "Create form"}
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
