import { actions, moods, tags } from "../../data";

export async function POST(request) {
  let entry;
  try {
    entry = await request.json();
  } catch {
    return Response.json({ error: "Send a valid check-in." }, { status: 400 });
  }

  if (!entry || !moods.some(({ label }) => label === entry.mood)
    || !Number.isInteger(entry.stress) || entry.stress < 1 || entry.stress > 5
    || !Array.isArray(entry.tags) || entry.tags.length > tags.length
    || !entry.tags.every((tag) => tags.includes(tag))) {
    return Response.json({ error: "Choose a mood and a valid stress level." }, { status: 400 });
  }

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return Response.json({ error: "AI is unavailable until a Gemini API key is configured." }, { status: 503 });
  }
  const model = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
  const checkIn = { mood: entry.mood, stress: entry.stress, tags: entry.tags };

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          contents: [{ parts: [{ text: `Pick one practical action from this list for a college student. Use the selected stressors to choose a relevant action and the mood and stress level to choose a manageable one. Return only the 1-based action number.\nCheck-in: ${JSON.stringify(checkIn)}\nActions:\n${actions.map((action, index) => `${index + 1}. ${action}`).join("\n")}` }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 128, responseMimeType: "application/json",
            responseSchema: { type: "INTEGER", minimum: 1, maximum: actions.length } },
        }),
      },
    );
    if (!response.ok) throw new Error("Gemini request failed");
    const result = await response.json();
    const parts = result.candidates?.[0]?.content?.parts ?? [];
    const selected = JSON.parse(parts.filter((part) => !part.thought).map((part) => part.text ?? "").join(""));
    if (!Number.isInteger(selected) || selected < 1 || selected > actions.length) {
      throw new Error("Invalid action selection");
    }
    return Response.json({ suggestion: actions[selected - 1] });
  } catch {
    return Response.json({ error: "Couldn’t get a suggestion right now. You can try again in a moment." }, { status: 502 });
  }
}
