const promptInput = document.getElementById("promptInput");
const parseBtn = document.getElementById("parseBtn");
const loginBtn = document.getElementById("loginBtn");
const checkAuthBtn = document.getElementById("checkAuthBtn");
const statusText = document.getElementById("statusText");
const parsedJson = document.getElementById("parsedJson");

const confirmDialog = document.getElementById("confirmDialog");
const confirmForm = document.getElementById("confirmForm");
const cancelDialogBtn = document.getElementById("cancelDialogBtn");

const titleInput = document.getElementById("titleInput");
const targetDateInput = document.getElementById("targetDateInput");
const timezoneInput = document.getElementById("timezoneInput");
const notesInput = document.getElementById("notesInput");

function setStatus(message, isError = false) {
  statusText.textContent = message;
  statusText.classList.toggle("error", isError);
}

function toLocalDateTime(rawDate) {
  const date = new Date(rawDate);
  if (Number.isNaN(date.getTime())) return "";

  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function toTargetDate(dateTimeLocal) {
  return `${dateTimeLocal}:00`;
}

async function api(path, method = "GET", body = null) {
  const options = {
    method,
    credentials: "include",
    headers: { "Content-Type": "application/json" },
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(path, options);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || data.details || "Request failed");
  }

  return data;
}

async function checkAuth() {
  const data = await api("/auth/status");
  if (data.authenticated) {
    setStatus(`Authenticated as ${data.user.email}`);
  } else {
    setStatus("Not authenticated. Click Login with Google.");
  }
}

parseBtn.addEventListener("click", async () => {
  try {
    const prompt = promptInput.value.trim();
    if (!prompt) {
      setStatus("Please enter a prompt first.", true);
      return;
    }

    setStatus("Parsing prompt...");

    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    const localTime = new Date().toString();

    const data = await api("/api/parse", "POST", {
      prompt,
      userTimezone: timezone,
      localTime,
    });

    parsedJson.textContent = JSON.stringify(data, null, 2);

    if (!data.isTaskCreation) {
      if (confirmDialog.open) {
        confirmDialog.close();
      }
      setStatus(data.message || "I am here to create tasks only.", true);
      return;
    }

    titleInput.value = data.title || "";
    targetDateInput.value = toLocalDateTime(data.targetDate);
    timezoneInput.value = data.timezone || timezone;
    notesInput.value = data.notes || "";

    confirmDialog.showModal();
    setStatus("Parsed successfully. Review and confirm.");
  } catch (error) {
    setStatus(error.message || "Failed to parse prompt", true);
  }
});

confirmForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  try {
    const payload = {
      title: titleInput.value.trim(),
      targetDate: toTargetDate(targetDateInput.value),
      timezone: timezoneInput.value.trim(),
      notes: notesInput.value.trim(),
    };

    if (!payload.title || !targetDateInput.value || !payload.timezone) {
      setStatus("Title, target date and timezone are required.", true);
      return;
    }

    setStatus("Creating Google Calendar event and Google Task...");
    const result = await api("/api/sync-google", "POST", payload);

    parsedJson.textContent = JSON.stringify({ payload, result }, null, 2);
    confirmDialog.close();
    setStatus("Created in Google Calendar and Google Tasks.");
  } catch (error) {
    setStatus(error.message || "Failed to sync", true);
  }
});

cancelDialogBtn.addEventListener("click", () => {
  confirmDialog.close();
});

loginBtn.addEventListener("click", () => {
  window.location.href = "/auth/google";
});

checkAuthBtn.addEventListener("click", async () => {
  try {
    await checkAuth();
  } catch (error) {
    setStatus(error.message || "Failed to check auth", true);
  }
});

checkAuth().catch(() => {
  setStatus("Start backend and open this page from backend URL.", true);
});
