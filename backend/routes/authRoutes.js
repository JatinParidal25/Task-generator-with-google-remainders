const express = require("express");
const {
  authFailure,
  authStatus,
  finishGoogleAuth,
  sessionDebug,
  startGoogleAuth,
} = require("../controllers/authController");

const router = express.Router();

// Groups all authentication endpoints under a single router to isolate auth concerns.
router.get("/google", startGoogleAuth);
router.get("/google/callback", ...finishGoogleAuth);
router.get("/failure", authFailure);
router.get("/status", authStatus);
router.get("/session-debug", sessionDebug);

module.exports = router;
