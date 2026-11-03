import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { FormModel } from "@/lib/models";
import { getOwnerId } from "@/lib/auth";
import { formMetadataSchema } from "@/types/form";

export async function POST(request: Request) {
  try {
    const ownerId = await getOwnerId();
    const body = await request.json();
    const metadata = formMetadataSchema.parse(body.metadata);
    await connectDB();
    const form = await FormModel.create({
      title: metadata.form.title,
      description: metadata.form.description,
      metadata, ownerId, status: "draft",
    });
    return NextResponse.json({ success: true, formId: String(form._id) }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create form." }, { status: 400 });
  }
}
