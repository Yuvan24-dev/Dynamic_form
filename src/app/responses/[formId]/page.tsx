import Link from "next/link";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { FormModel, ResponseModel } from "@/lib/models";
import { requireOwner } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ResponsesPage({
  params,
}: {
  params: Promise<{ formId: string }>;
}) {
  const { formId } = await params;
  const ownerId = await requireOwner();
  await connectDB();
  const form = await FormModel.findOne({ _id: formId, ownerId }).lean();
  if (!form || Array.isArray(form)) notFound();
  const responses = await ResponseModel.find({ formId })
    .sort({ createdAt: -1 })
    .lean();
  const fields = form.metadata.fields as { id: string; label: string }[];
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-5 py-10">
      <Link href="/" className="text-sm text-slate-500">
        ← Dashboard
      </Link>
      <div className="mt-7">
        <h1 className="text-3xl font-bold">{form.title} — Responses</h1>
        <p className="mt-2 text-sm text-slate-500">
          {responses.length} submissions received
        </p>
      </div>
      {responses.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-14 text-center text-sm text-slate-500">
          No responses yet. Share your published form to collect responses.
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {responses.map((response: any, index: number) => (
            <details
              key={String(response._id)}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <summary className="cursor-pointer text-sm font-semibold">
                Response #{responses.length - index} ·{" "}
                {new Date(response.createdAt).toLocaleString()}
              </summary>
              <div className="mt-5 divide-y divide-slate-100">
                {fields.map((field) => {
                  const answer = response.answers.find(
                    (a: any) => a.fieldId === field.id,
                  );
                  return (
                    <div key={field.id} className="py-3">
                      <p className="text-xs font-semibold text-slate-500">
                        {field.label}
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-sm">
                        {Array.isArray(answer?.value)
                          ? answer.value.join(", ")
                          : String(answer?.value ?? "—")}
                      </p>
                    </div>
                  );
                })}
              </div>
            </details>
          ))}
        </div>
      )}
    </main>
  );
}
