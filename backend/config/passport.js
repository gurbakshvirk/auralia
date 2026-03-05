const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const User = require("../models/User");
const jwt = require("jsonwebtoken");

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,

      // MUST MATCH GOOGLE CONSOLE EXACTLY
      callbackURL: `${process.env.BACKEND_URL}/api/auth/google/callback`,
    },

    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails[0].value;

        let user = await User.findOne({ email });

        if (!user) {
          // create unique username
          let base = profile.displayName.replace(/\s+/g, "").toLowerCase();
          let username = base;
          let n = 1;

          while (await User.findOne({ username })) {
            username = `${base}${n++}`;
          }

          user = await User.create({
            name: profile.displayName,
            username,
            email,
            phone: "0000000000",
            password: null,          // OK for Google users
            isGoogleUser: true,
            role: "user",
          });
        }

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

passport.serializeUser((user, done) => done(null, user._id));

passport.deserializeUser(async (id, done) => {
  const user = await User.findById(id);
  done(null, user);
});
