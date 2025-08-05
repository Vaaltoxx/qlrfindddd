// server/middleware/auth.js
// Vérifie session user ou secret bot
function requireAuthOrBot(req, res, next) {
  if (req.headers['x-bot-secret'] === process.env.DISCORD_BOT_API_SECRET) {
    return next();
  }
  if (req.session?.user) {
    return next();
  }
  return res.status(401).json({ error: "Unauthorized" });
}

// Vérifie session user
function requireAuth(req, res, next) {
  if (!req.session?.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

module.exports = { requireAuth, requireAuthOrBot };
