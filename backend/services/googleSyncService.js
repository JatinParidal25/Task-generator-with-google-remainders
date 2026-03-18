const { google } = require("googleapis");

function getGoogleAuth(user) {
  const client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID || process.env.CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET || process.env.CLIENT_SECRET,
  );

  client.setCredentials({
    access_token: user.accessToken,
    refresh_token: user.refreshToken || undefined,
  });

  return client;
}

async function syncToGoogle({ user, title, targetDate, timezone, notes }) {
  const auth = getGoogleAuth(user);
  const calendar = google.calendar({ version: "v3", auth });
  const tasks = google.tasks({ version: "v1", auth });

  const start = { dateTime: targetDate, timeZone: timezone };
  const endTime = new Date(targetDate);
  if (!Number.isNaN(endTime.getTime())) {
    endTime.setMinutes(endTime.getMinutes() + 30);
  }

  const end = {
    dateTime: Number.isNaN(endTime.getTime())
      ? targetDate
      : endTime.toISOString(),
    timeZone: timezone,
  };

  const calendarEvent = await calendar.events.insert({
    calendarId: "primary",
    requestBody: {
      summary: title,
      description: notes || "Synced from task generator",
      start,
      end,
      reminders: {
        useDefault: false,
        overrides: [
          { method: "popup", minutes: 30 },
          { method: "popup", minutes: 10 },
        ],
      },
    },
  });

  const dueDate = new Date(targetDate);
  const due = Number.isNaN(dueDate.getTime())
    ? undefined
    : dueDate.toISOString();

  const task = await tasks.tasks.insert({
    tasklist: "@default",
    requestBody: {
      title,
      notes: notes || `Scheduled at ${targetDate} (${timezone})`,
      due,
    },
  });

  return {
    calendarEvent: {
      id: calendarEvent.data.id,
      htmlLink: calendarEvent.data.htmlLink,
    },
    googleTask: {
      id: task.data.id,
      selfLink: task.data.selfLink,
    },
  };
}

module.exports = {
  syncToGoogle,
};
