import Link from "next/link";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { FormModel } from "@/lib/models";
import { requireOwner } from "@/lib/auth";
import { PreviewClient } from "@/components/preview-client";

export const dynamic = "force-dynamic";

export default async function PreviewPage({
  params,
}: {
  params: Promise<{ formId: string }>;
}) {
  const { formId } = await params;
  const ownerId = await requireOwner();
  await connectDB();
  const form = await FormModel.findOne({ _id: formId, ownerId }).lean();
  if (!form || Array.isArray(form)) notFound();
  const metadata = JSON.parse(JSON.stringify(form.metadata));
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-5 py-10">
      <Link href={`/builder/${formId}`} className="text-sm text-slate-500">
        ← Back to editor
      </Link>
      <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <h1 className="text-2xl font-bold">{metadata.form.title}</h1>
        <p className="mt-2 text-sm text-slate-500">
          {metadata.form.description}
        </p>
        <div className="mt-8">
          <PreviewClient metadata={metadata} />
        </div>
      </div>
    </main>
  );
}
