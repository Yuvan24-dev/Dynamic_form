import Groq from "groq-sdk";
import { formMetadataSchema } from "@/types/form";

export async function generateFormMetadata(input: string, title?: string, description?: string) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not configured. Add it to your .env.local file.");
  }

  const groq = new Groq({ apiKey, timeout: 30_000, maxRetries: 1 });
  const prompt = `
Create a dynamic form definition from the user's natural-language questions.
The user should only need to provide questions and any answer choices. They are NOT
expected to specify field types, required flags, placeholders, or technical metadata.
Infer the most suitable field configuration from the meaning of each question.

Return ONLY a valid JSON object with this exact structure:
{
  "form": { "title": "string", "description": "string" },
  "settings": { "questionsPerPage": 5 },
  "fields": [
    {
      "id": "unique string id",
      "name": "uniqueCamelCaseName",
      "label": "question shown to respondent",
      "type": "text|email|number|textarea|radio|checkbox|select|yes_no",
      "placeholder": "short helpful placeholder or empty string",
      "required": false,
      "options": [],
      "validation": {}
    }
  ]
}

FIELD TYPE RULES:
- Name, short response, title, address, and other short written answers: text.
- Email address: email, with validation {"format":"email"}.
- Numeric answer or count: number.
- Detailed explanation, feedback, comments, or description: textarea.
- Yes/no question: yes_no.
- When answer choices are supplied and respondent chooses exactly one: radio or select.
- When answer choices are supplied and respondent may choose multiple: checkbox.
- Use checkbox only when the wording clearly says multiple selections are allowed, for
  example "select all that apply", "choose multiple", or equivalent.
- If options are supplied but single vs multiple selection is unclear, choose a
  single-choice field: radio for up to five choices, otherwise select.
- Preserve supplied choices exactly and in their original order. Do not invent choices.

REQUIRED RULES:
- The user does not have to specify required/optional in Simple Mode.
- Set required=false when mandatory status is not clear.
- Set required=true only when explicitly indicated or inherently necessary for the
  stated form purpose. Do not mark every field required.
- The form owner can change this setting in the form editor after generation.

GENERAL RULES:
- Create one field for each distinct question.
- Attach options written below a question or introduced by "Options:" to that question.
- Do not turn instructions or option lists into separate questions.
- Give every field a unique id and unique camelCase name.
- Use options: [] for field types that do not use choices.
- Use validation: {} unless relevant validation is appropriate.
- Set questionsPerPage to 5.
- Do not omit user questions or add unrelated questions.
- Do not return markdown, comments, HTML, JSX, or executable code.

Form title: ${title?.trim() || "Untitled Form"}
Form description: ${description?.trim() || ""}
User's questions:
${input}
`;

  const completion = await groq.chat.completions.create({
    model: "openai/gpt-oss-20b",
    messages: [
      { role: "system", content: "You convert natural-language form questions into valid JSON metadata. Return JSON only." },
      { role: "user", content: prompt },
    ],
    response_format: { type: "json_object" },
    temperature: 0.2,
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) throw new Error("The AI returned an empty response. Please try again.");

  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error("The AI returned invalid JSON. Please try again.");
  }

  return formMetadataSchema.parse(parsed);
}
