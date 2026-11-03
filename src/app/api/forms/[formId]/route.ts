import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { FormModel } from "@/lib/models";
import { requireOwner } from "@/lib/auth";
import { formMetadataSchema } from "@/types/form";

export async function GET(_request: Request, { params }: { params: Promise<{ formId: string }> }) {
  try {
    const ownerId = await requireOwner();
    const { formId } = await params;
    await connectDB();
    const form = await FormModel.findOne({ _id: formId, ownerId }).lean();
    if (!form) return NextResponse.json({ error: "Form not found." }, { status: 404 });
    return NextResponse.json({ form });
  } catch {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ formId: string }> }) {
  try {
    const ownerId = await requireOwner();
    const { formId } = await params;
    const body = await request.json();
    const metadata = formMetadataSchema.parse(body.metadata);
    await connectDB();
    const update: Record<string, unknown> = {
      title: metadata.form.title,
      description: metadata.form.description,
      metadata,
    };
    if (body.publish) {
      update.status = "published";
      update.publicId = crypto.randomUUID().replaceAll("-", "").slice(0, 16);
    }
    const form = await FormModel.findOneAndUpdate(
      { _id: formId, ownerId }, { $set: update }, { new: true, runValidators: true }
    );
    if (!form) return NextResponse.json({ error: "Form not found." }, { status: 404 });
    const base = process.env.APP_URL || new URL(request.url).origin;
    return NextResponse.json({
      success: true, status: form.status,
      publicUrl: form.publicId ? `${base}/forms/${form.publicId}` : null,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update form." }, { status: 400 });
  }
}
