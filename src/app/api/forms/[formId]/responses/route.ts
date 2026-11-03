import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { FormModel, ResponseModel } from "@/lib/models";
import { validateAnswers } from "@/lib/validate-answers";
import { formMetadataSchema } from "@/types/form";
import { requireOwner } from "@/lib/auth";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ formId: string }> },
) {
  try {
    const { formId } = await params;
    const body = await request.json();
    await connectDB();
    const form = await FormModel.findOne({
      _id: formId,
      status: "published",
    }).lean();

    if (!form || Array.isArray(form)) {
      return NextResponse.json(
        { error: "Published form not found." },
        { status: 404 },
      );
    }

    const metadata = formMetadataSchema.parse(form.metadata);
    const validationError = validateAnswers(metadata, body.answers);
    if (validationError)
      return NextResponse.json({ error: validationError }, { status: 400 });
    const response = await ResponseModel.create({
      formId: form._id,
      answers: body.answers,
    });
    return NextResponse.json(
      {
        success: true,
        message: "Form submitted successfully.",
        responseId: String(response._id),
      },
      { status: 201 },
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Unable to submit response." },
      { status: 400 },
    );
  }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ formId: string }> },
) {
  try {
    const ownerId = await requireOwner();
    const { formId } = await params;
    await connectDB();
    const form = await FormModel.findOne({ _id: formId, ownerId });
    if (!form)
      return NextResponse.json({ error: "Form not found." }, { status: 404 });
    const responses = await ResponseModel.find({ formId })
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ responses });
  } catch {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
}
