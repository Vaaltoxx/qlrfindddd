// server/controllers/authController.js
const fetch = require('node-fetch');
const userModel = require('../models/user');

exports.discordAuth = (req, res) => {
  if (req.query.ref) req.session.ref = req.query.ref;
  const params = new URLSearchParams({
    client_id: process.env.CLIENT_ID,
    redirect_uri: process.env.REDIRECT_URI,
    response_type: 'code',
    scope: 'identify email guilds.join guilds',
  });
  res.redirect(`https://discord.com/api/oauth2/authorize?${params}`);
};

exports.discordCallback = async (req, res) => {
  const code = req.query.code;
  if (!code) return res.redirect(process.env.FRONTEND_URL);

  try {
    // 1) exchange code → token
    const tokenRes = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type':'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: process.env.CLIENT_ID,
        client_secret: process.env.CLIENT_SECRET,
        grant_type: 'authorization_code',
        code, redirect_uri: process.env.REDIRECT_URI,
        scope: 'identify email guilds.join guilds'
      })
    });
    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) throw new Error('No token');

    // 2) fetch user
    const userRes = await fetch('https://discord.com/api/users/@me', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });
    const du = await userRes.json();

    // 3) findOrCreate in DB
    const user = await userModel.findOrCreateUser({
      id: du.id, username: du.username,
      avatar: du.avatar, email: du.email
    });

    // 4) store session
    req.session.user = {
      id: user.id,
      username: user.username,
      avatar: user.avatar,
      email: user.email,
      token: tokenData.access_token
    };

    // 5) handle referral
    let ref = req.cookies.referrer_id || req.session.ref;
    if (ref && ref !== user.id) {
      const exists = await userModel.checkAffiliate(ref, user.id);
      if (!exists) {
        await userModel.addAffiliate(ref, user.id);
      }
    }
    res.clearCookie('referrer_id');
    req.session.save(() => res.redirect(process.env.FRONTEND_URL));
  } catch (err) {
    console.error(err);
    res.redirect(process.env.FRONTEND_URL);
  }
};

exports.status = (req, res) => {
  res.json({ user: req.session.user || null });
};

exports.logout = (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
};
