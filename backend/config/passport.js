const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const { getUserById, upsertUserByGoogleProfile } = require("../sqlite-db");

// Passport stores only the user id in session cookie-backed storage to keep the session payload small.
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// On each authenticated request, Passport rehydrates req.user from SQLite using the stored id.
passport.deserializeUser((id, done) => {
  getUserById(id)
    .then((user) => done(null, user || false))
    .catch((error) => done(error));
});

// Google OAuth strategy exchanges auth code for tokens and persists user/token state in SQLite.
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID || process.env.CLIENT_ID,
      clientSecret:
        process.env.GOOGLE_CLIENT_SECRET || process.env.CLIENT_SECRET,
      callbackURL: "/auth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const user = await upsertUserByGoogleProfile({
          googleId: profile.id,
          email: profile.emails?.[0]?.value || null,
          accessToken,
          refreshToken: refreshToken || null,
        });
        done(null, user);
      } catch (error) {
        done(error);
      }
    },
  ),
);

module.exports = passport;
