"use client";
import type { FormMetadata } from "@/types/form";
import { DynamicForm } from "@/components/dynamic-form";
export function PreviewClient({ metadata }: { metadata: FormMetadata }) {
  return <DynamicForm metadata={metadata} mode="preview" />;
}
