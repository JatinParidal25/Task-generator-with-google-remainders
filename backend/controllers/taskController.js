const { parseTaskIntent } = require("../services/agentService");
const { syncToGoogle } = require("../services/googleSyncService");

// Natural-language parsing endpoint delegates prompt engineering and JSON extraction to the AI module.
async function parseTask(req, res) {
  try {
    const { userInput, prompt, userTimezone, timezone, localTime } = req.body;
    const textToParse = userInput || prompt;
    const tz = userTimezone || timezone;

    if (!textToParse) {
      res.status(400).json({ error: "prompt or userInput is required" });
      return;
    }

    const result = await parseTaskIntent(textToParse, tz, localTime);
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// Writes one logical reminder to both Google Calendar and Google Tasks to keep notification channels in sync.
async function syncGoogle(req, res) {
  try {
    const { title, targetDate, timezone, notes } = req.body;

    if (!title || !targetDate || !timezone) {
      res
        .status(400)
        .json({ error: "title, targetDate, and timezone are required" });
      return;
    }

    const synced = await syncToGoogle({
      user: req.user,
      title,
      targetDate,
      timezone,
      notes,
    });

    res.status(200).json({
      success: true,
      ...synced,
    });
  } catch (error) {
    res.status(500).json({
      error: "Failed to sync to Google Calendar and Google Tasks",
      details: error.message,
    });
  }
}

module.exports = {
  parseTask,
  syncGoogle,
};
