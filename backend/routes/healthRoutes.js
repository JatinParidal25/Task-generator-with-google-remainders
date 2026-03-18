const express = require("express");
const { health } = require("../controllers/authController");

const router = express.Router();

// Kept separate so infra checks can stay independent from auth/task route groups.
router.get("/health", health);

module.exports = router;
