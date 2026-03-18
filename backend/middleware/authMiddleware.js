// This middleware blocks protected routes until Passport confirms a valid user session.
function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated && req.isAuthenticated()) {
    next();
    return;
  }

  res
    .status(401)
    .json({ error: "Not authenticated. Login via /auth/google first." });
}

module.exports = {
  ensureAuthenticated,
};
