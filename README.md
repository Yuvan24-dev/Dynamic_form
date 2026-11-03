# Formcraft AI — Dynamic Form Builder

## Requirements
- Node.js LTS
- npm
- MongoDB Atlas database
- Groq API key

## Setup
1. Extract the project.
2. Open the extracted folder in VS Code.
3. Run `npm install`.
4. Copy `.env.example` to `.env.local`.
5. Add your MongoDB connection string and Groq API key.
6. Run `npm run dev`.
7. Open http://localhost:3000.

## Environment variables
- `MONGODB_URI`: MongoDB Atlas connection string.
- `GROQ_API_KEY`: Groq API key. Keep this server-side only.
- `APP_URL`: `http://localhost:3000` locally.

## Current implementation
- Simple Mode: users enter natural-language questions; Groq infers suitable answer fields.
- Advanced Mode: users manually configure questions, field types, choices, placeholders and required status.
- Both creation modes save the same JSON metadata structure and open the existing form editor.
- AI-generated JSON metadata using Groq.
- Zod validation of generated form metadata.
- MongoDB persistence for forms and responses.
- Dynamic field rendering from metadata.
- Form editor and question type changes.
- Questions-per-page configuration.
- Shared DynamicForm renderer for preview and public submission.
- Publishing and public URL.
- Server-side response validation.
- Owner response page.

## Important assessment limitation
The owner identity is a lightweight browser cookie, as allowed for a prototype. It is not production-grade authentication. For deployment or real users, replace it with proper authentication, add CSRF/rate limiting, and harden public submission abuse protection.

## Notes
The project uses Next.js App Router and TypeScript. All form questions are generated or edited as JSON metadata; the renderer does not contain form-specific questions.
