# Simple and Advanced Form Creation Modes

## Updated files
- `src/app/create/page.tsx`: adds Simple Mode and Advanced Mode.
- `src/lib/ai.ts`: Groq JSON metadata generation and natural-language field inference.
- `src/app/api/ai/generate/route.ts`: accepts title, description and questions.
- `package.json`: replaces the Gemini SDK with `groq-sdk`.
- `.env.example` and `README.md`: use `GROQ_API_KEY`.

## Simple Mode
The user enters questions and optional answer choices in one text area. AI infers text, email, number, textarea, yes/no, radio, select, or checkbox fields. Checkbox is used only when wording clearly indicates multiple selections. Required defaults to false unless mandatory status is clear. Generated fields can be reviewed and changed in the existing editor.

## Advanced Mode
The user adds questions individually and selects the answer field type, answer choices (when applicable), placeholder, and required status. It does not make an AI request.

## Shared flow
Both modes create the same `FormMetadata` JSON structure, save through the existing `/api/forms` endpoint, and navigate to the existing `/builder/[formId]` editor. The existing preview and published form flow remains unchanged and continues to use the shared `DynamicForm` renderer.

## Setup
Add `GROQ_API_KEY` to `.env.local`, then run `npm install` and `npm run dev`. Keep `.env.local` private and do not commit it.
