const passport = require("../config/passport");

// Stateless health endpoint used by deployment checks and local smoke tests.
function health(_req, res) {
  res.status(200).json({ ok: true });
}

// This endpoint exposes whether Passport resolved req.user from the current session cookie.
function authStatus(req, res) {
  if (!req.user) {
    res.status(200).json({ authenticated: false });
    return;
  }

  res.status(200).json({
    authenticated: true,
    user: {
      id: req.user.id,
      email: req.user.email,
      googleId: req.user.googleId,
    },
  });
}

// Extra diagnostics to inspect session linkage when browser/client cookie behavior is unclear.
function sessionDebug(req, res) {
  res.status(200).json({
    hasSession: Boolean(req.session),
    sessionId: req.sessionID || null,
    isAuthenticated: req.isAuthenticated ? req.isAuthenticated() : false,
    user: req.user
      ? {
          id: req.user.id,
          email: req.user.email,
          googleId: req.user.googleId,
        }
      : null,
  });
}

function authFailure(_req, res) {
  res.status(401).json({ error: "Authentication failed" });
}

const startGoogleAuth = passport.authenticate("google", {
  scope: [
    "profile",
    "email",
    "https://www.googleapis.com/auth/calendar",
    "https://www.googleapis.com/auth/tasks",
  ],
  accessType: "offline",
  prompt: "consent",
});

const finishGoogleAuth = [
  passport.authenticate("google", {
    failureRedirect: "/auth/failure",
    session: true,
  }),
  (_req, res) => {
    res.redirect(process.env.AUTH_SUCCESS_REDIRECT || "/");
  },
];

module.exports = {
  authFailure,
  authStatus,
  finishGoogleAuth,
  health,
  sessionDebug,
  startGoogleAuth,
};
