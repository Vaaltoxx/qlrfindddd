// server/middleware/rateLimiter.js
const rateLimit = require('express-rate-limit');
const { ipKeyGenerator } = require('express-rate-limit');

const qcLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: (req, res) => {
    if (req.session?.user?.id === process.env.ADMIN_DISCORD_ID) return Infinity;
    if (req.headers['x-bot-secret'] === process.env.DISCORD_BOT_API_SECRET) return Infinity;
    return req.session?.user ? 120 : 15;
  },
  keyGenerator: req => {
    // on priorise user.id ou x-bot-secret, sinon on bascule sur le helper IPv6-safe
    if (req.session?.user?.id) return String(req.session.user.id);
    if (req.headers['x-bot-secret']) return req.headers['x-bot-secret'];
    return ipKeyGenerator(req);
  },
  handler: (req, res) => {
    if (!req.session?.user) {
      return res.status(429).json({
        error: "Limite de 15 requêtes/h sans compte. Merci de vous connecter.",
        loginRequired: true
      });
    }
    res.status(429).json({
      error: "Limite de 120 requêtes/h atteinte. Veuillez réessayer plus tard.",
      loginRequired: false
    });
  }
});

module.exports = qcLimiter;
