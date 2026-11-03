import { notFound } from "next/navigation";
import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import { FormModel } from "@/lib/models";
import { requireOwner } from "@/lib/auth";
import { FormEditor } from "@/components/form-editor";

export const dynamic = "force-dynamic";

export default async function BuilderPage({
  params,
}: {
  params: Promise<{ formId: string }>;
}) {
  const { formId } = await params;
  const ownerId = await requireOwner();

  await connectDB();

  const form = await FormModel.findOne({
    _id: formId,
    ownerId,
  }).lean();

  if (!form || Array.isArray(form)) {
    notFound();
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 py-8">
      <Link href="/" className="text-sm text-slate-500 hover:text-slate-900">
        ← Dashboard
      </Link>

      <div className="mb-7 mt-6">
        <p className="text-sm font-bold text-indigo-600">FORM EDITOR</p>
        <h1 className="mt-2 text-3xl font-bold">Customize your form</h1>
        <p className="mt-1 text-sm text-slate-500">
          Edit the generated metadata. Changes are saved to your draft.
        </p>
      </div>

      <FormEditor
        formId={String(form._id)}
        initialMetadata={JSON.parse(JSON.stringify(form.metadata))}
        initialStatus={form.status}
      />
    </main>
  );
}
