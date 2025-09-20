const GoogleStrategy = require('passport-google-oauth20').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;
const { db } = require('../config/database');

module.exports = function(passport) {
  // Google Strategy
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.SERVER_URL + '/api/auth/google/callback',
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      // Find or create user
      let user = await db('users').where({ email: profile.emails[0].value }).first();
      if (!user) {
        // Create new user
        const [newUser] = await db('users').insert({
          first_name: profile.name.givenName || 'Google',
          last_name: profile.name.familyName || 'User',
          email: profile.emails[0].value,
          email_verified: true,
          status: 'active',
          role: 'entrepreneur',
          social_provider: 'google',
          social_id: profile.id
        }).returning('*');
        user = newUser;
        // Create wallet
        await db('wallets').insert({ user_id: user.id, balance: 0, currency: 'USD' });
      }
      return done(null, user);
    } catch (err) {
      return done(err, null);
    }
  }));

  // Facebook Strategy
  passport.use(new FacebookStrategy({
    clientID: process.env.FACEBOOK_APP_ID,
    clientSecret: process.env.FACEBOOK_APP_SECRET,
    callbackURL: process.env.SERVER_URL + '/api/auth/facebook/callback',
    profileFields: ['id', 'emails', 'name']
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      let email = (profile.emails && profile.emails[0] && profile.emails[0].value) || `${profile.id}@facebook.com`;
      let user = await db('users').where({ email }).first();
      if (!user) {
        const [newUser] = await db('users').insert({
          first_name: profile.name.givenName || 'Facebook',
          last_name: profile.name.familyName || 'User',
          email,
          email_verified: true,
          status: 'active',
          role: 'entrepreneur',
          social_provider: 'facebook',
          social_id: profile.id
        }).returning('*');
        user = newUser;
        await db('wallets').insert({ user_id: user.id, balance: 0, currency: 'USD' });
      }
      return done(null, user);
    } catch (err) {
      return done(err, null);
    }
  }));
};
