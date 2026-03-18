require("dotenv").config();

const { initializeDb } = require("./sqlite-db");
const { PORT, createApp } = require("./app");

async function startServer() {
  // Database schema is initialized before the HTTP server starts accepting requests.
  await initializeDb();
  const app = createApp();

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
