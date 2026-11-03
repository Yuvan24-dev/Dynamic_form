import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { FormModel } from "@/lib/models";
import { PublicFormClient } from "@/components/public-form-client";

export const dynamic = "force-dynamic";

export default async function PublicFormPage({
  params,
}: {
  params: Promise<{ publicId: string }>;
}) {
  const { publicId } = await params;
  await connectDB();
  const form = await FormModel.findOne({
    publicId,
    status: "published",
  }).lean();
  if (!form || Array.isArray(form)) notFound();
  const metadata = JSON.parse(JSON.stringify(form.metadata));
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-5 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
        <p className="text-xs font-bold tracking-wider text-indigo-600">
          FORMCRAFT
        </p>
        <h1 className="mt-3 text-3xl font-bold">{metadata.form.title}</h1>
        <p className="mt-2 text-sm text-slate-500">
          {metadata.form.description}
        </p>
        <div className="mt-9">
          <PublicFormClient formId={String(form._id)} metadata={metadata} />
        </div>
      </div>
      <p className="mt-5 text-center text-xs text-slate-400">
        Powered by Formcraft AI
      </p>
    </main>
  );
}
