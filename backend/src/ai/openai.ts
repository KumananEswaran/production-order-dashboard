import OpenAI from "openai";

const DEFAULT_MODEL = "gpt-4o-mini";
const TIMEOUT_MS = 20_000;

export async function askForJson(instructions: string, input: string): Promise<string> {
  const client = new OpenAI({ timeout: TIMEOUT_MS, maxRetries: 1 });
  const completion = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || DEFAULT_MODEL,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: instructions },
      { role: "user", content: input },
    ],
  });

  return completion.choices[0]?.message.content ?? "";
}
