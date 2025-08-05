require('dotenv').config();
const express    = require('express');
const helmet     = require('helmet');
const cors       = require('cors');
const compression= require('compression');
const cookieParser = require('cookie-parser');
const session      = require('express-session');
const pgSession    = require('connect-pg-simple')(session);

const { requireAuth, requireAuthOrBot } = require('./middleware/auth');
const qcLimiter    = require('./middleware/rateLimiter');

const authRoutes        = require('./routes/authRoutes');
const productRoutes     = require('./routes/productRoutes');
const qcRoutes          = require('./routes/qcRoutes');
const imageSearchRoutes = require('./routes/imageSearchRoutes');
const guildRoutes       = require('./routes/guildRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares globaux
app.use(helmet());
app.use(cookieParser());
app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));
app.use(express.json({ limit: '10kb' }));
app.use(compression());
app.set('trust proxy', 1);
// middleware de gestion d'erreur Express
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erreur interne du serveur' });
});

app.use(session({
  store: new pgSession({ conString: process.env.DATABASE_URL }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 365 * 24 * 60 * 60 * 1000,
  }
}));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/qc', qcLimiter, qcRoutes);
app.use('/api/search-taobao-image', requireAuthOrBot, imageSearchRoutes);
app.use('/api/guild-channels', requireAuth, guildRoutes);

// Uploads & proxy
app.use('/uploads', express.static('uploads'));

// Point de santé
app.get('/', (_, res) => res.send('✅ API OK'));

app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
);
// capturer les exceptions non prises en compte
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection:', reason);
});
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});
