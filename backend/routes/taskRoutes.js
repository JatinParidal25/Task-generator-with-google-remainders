const express = require("express");
const { ensureAuthenticated } = require("../middleware/authMiddleware");
const { parseTask, syncGoogle } = require("../controllers/taskController");

const router = express.Router();

// Public endpoint for text-to-task parsing.
router.post("/parse", parseTask);

// Protected endpoint that requires a valid Passport session for Google API calls.
router.post("/sync-google", ensureAuthenticated, syncGoogle);

module.exports = router;
