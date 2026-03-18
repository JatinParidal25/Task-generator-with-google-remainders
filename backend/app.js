const express = require("express");
const path = require("path");
const session = require("express-session");
const passport = require("./config/passport");

const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");
const healthRoutes = require("./routes/healthRoutes");

const PORT = Number(process.env.PORT) || 5000;

function createApp() {
  const app = express();

  app.use(express.json());

  // express-session stores the server-side session; cookie only carries a session id reference.
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "task-generator-dev-secret",
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        maxAge: 1000 * 60 * 60 * 24 * 7,
      },
    }),
  );

  app.use(passport.initialize());
  app.use(passport.session());

  app.use(healthRoutes);
  app.use("/auth", authRoutes);
  app.use("/api", taskRoutes);

  // Serve the frontend from the same backend origin to avoid CORS complexity in MVP.
  const frontendPath = path.join(__dirname, "../frontend");
  app.use(express.static(frontendPath));
  app.get("/", (_req, res) => {
    res.sendFile(path.join(frontendPath, "index.html"));
  });

  return app;
}

module.exports = {
  PORT,
  createApp,
};
