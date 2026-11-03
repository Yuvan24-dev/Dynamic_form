import mongoose, { Schema, models, model } from "mongoose";

const FormSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String, default: "" },
  metadata: { type: Schema.Types.Mixed, required: true },
  status: { type: String, enum: ["draft", "published"], default: "draft" },
  publicId: { type: String, unique: true, sparse: true },
  ownerId: { type: String, required: true, index: true },
}, { timestamps: true });

const ResponseSchema = new Schema({
  formId: { type: Schema.Types.ObjectId, ref: "Form", required: true, index: true },
  answers: [{
    fieldId: { type: String, required: true },
    value: { type: Schema.Types.Mixed },
  }],
}, { timestamps: true });

export const FormModel = models.Form || model("Form", FormSchema);
export const ResponseModel = models.FormResponse || model("FormResponse", ResponseSchema);
