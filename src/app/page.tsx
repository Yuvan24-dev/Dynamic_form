import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import { FormModel, ResponseModel } from "@/lib/models";
import { getOwnerId } from "@/lib/auth";
import { FilePlus2, ClipboardList, Send, FileText } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  await connectDB();
  const ownerId = await getOwnerId();
  const forms = await FormModel.find({ ownerId })
    .sort({ updatedAt: -1 })
    .lean();
  const formIds = forms.map((f: any) => f._id);
  const responseCount = await ResponseModel.countDocuments({
    formId: { $in: formIds },
  });
  const published = forms.filter((f: any) => f.status === "published").length;
  const drafts = forms.length - published;

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-5 py-10">
      <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold tracking-wide text-indigo-600">
            FORMCRAFT AI
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Your forms</h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, publish, and manage dynamic forms.
          </p>
        </div>
        <Link
          href="/create"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <FilePlus2 size={17} /> Create new form
        </Link>
      </header>

      <section className="mb-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total forms", value: forms.length, icon: FileText },
          { label: "Published", value: published, icon: Send },
          { label: "Drafts", value: drafts, icon: ClipboardList },
          {
            label: "Total responses",
            value: responseCount,
            icon: ClipboardList,
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between text-sm text-slate-500">
              <span>{item.label}</span>
              <item.icon size={18} />
            </div>
            <p className="mt-3 text-3xl font-bold">{item.value}</p>
          </div>
        ))}
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">Recent forms</h2>
          <span className="text-xs text-slate-500">{forms.length} forms</span>
        </div>
        {forms.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <FilePlus2 />
            </div>
            <h3 className="mt-4 font-semibold">No forms created yet</h3>
            <p className="mt-1 text-sm text-slate-500">
              Start with your questions and let AI build the form structure.
            </p>
            <Link
              href="/create"
              className="mt-5 inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Create your first form
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {forms.map((form: any) => (
              <article
                key={String(form._id)}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">{form.title}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                      {form.description || "No description"}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${form.status === "published" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}
                  >
                    {form.status}
                  </span>
                </div>
                <p className="mt-4 text-xs text-slate-400">
                  {form.fields?.length ?? form.metadata?.fields?.length ?? 0}{" "}
                  questions · Updated{" "}
                  {new Date(form.updatedAt).toLocaleDateString()}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white"
                    href={`/builder/${form._id}`}
                  >
                    Edit form
                  </Link>
                  <Link
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold"
                    href={`/preview/${form._id}`}
                  >
                    Preview
                  </Link>
                  <Link
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold"
                    href={`/responses/${form._id}`}
                  >
                    Responses
                  </Link>
                  {form.status === "published" && (
                    <Link
                      className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold"
                      href={`/forms/${form.publicId}`}
                    >
                      Open public form
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
