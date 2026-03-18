const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(
  process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY,
);

function parseAiJson(text) {
  const cleaned = String(text || "").trim().replace(/```json|```/gi, "");
  const first = cleaned.indexOf("{");
  const last = cleaned.lastIndexOf("}");

  if (first === -1 || last === -1 || last < first) {
    throw new Error("AI did not return valid JSON");
  }

  return JSON.parse(cleaned.slice(first, last + 1));
}

async function parseTaskIntent(userInput, userTimezone, localTime) {
  if (!userInput) {
    throw new Error("prompt is required");
  }

  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  const timezone = userTimezone || "UTC";

  const prompt = `
Context:
- Current UTC Time: ${new Date().toISOString()}
- User's Local Time: ${localTime || "not provided"}
- User's Timezone: ${timezone}

User Input:
"${userInput}"

Goal:
Classify whether this is a task/reminder/event creation request.

Rules:
1. Return ONLY JSON.
2. If input is NOT for creating a task/reminder/event, return:
   {
     "isTaskCreation": false,
     "message": "I am here to create tasks only.",
     "title": "",
     "targetDate": "",
     "timezone": "${timezone}",
     "notes": ""
   }
3. If input IS for creating a task/reminder/event, return:
   {
     "isTaskCreation": true,
     "message": "Task prompt detected.",
     "title": "string",
     "targetDate": "YYYY-MM-DDTHH:mm:ss",
     "timezone": "${timezone}",
     "notes": "string"
   }
4. If date/time is missing, infer a sensible next upcoming time.
`;

  const result = await model.generateContent(prompt);
  const parsed = parseAiJson(result.response.text());

  parsed.isTaskCreation = Boolean(parsed.isTaskCreation);
  parsed.message =
    parsed.message ||
    (parsed.isTaskCreation
      ? "Task prompt detected."
      : "I am here to create tasks only.");
  parsed.title = parsed.title || "";
  parsed.targetDate = parsed.targetDate || "";
  parsed.timezone = parsed.timezone || timezone;
  parsed.notes = parsed.notes || "";

  return parsed;
}

module.exports = {
  parseTaskIntent,
};
