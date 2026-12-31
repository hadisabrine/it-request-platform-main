require('dotenv').config();
const { requireAuth } = require('./controllers/middleware');
const requestRoutes = require('./routes/requests');
const express = require('express');
const path = require('path');
const session = require('express-session');
const pgSession = require('connect-pg-simple')(session);
const { Pool } = require('pg');

const authRoutes = require('./routes/auth');
const statsRoutes = require('./routes/stats');
const app = express();
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);

const pgPool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));
app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

app.use(session({
  store: new pgSession({ pool: pgPool }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 24, httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' } // 24h
}));

app.use((req, res, next) => {
  res.locals.isAuthenticated = Boolean(req.session.userId);
  next();
});

app.use(['/requests', '/stats'], requireAuth);

app.get('/', (req, res) => {
  res.render('index', { title: 'Plateforme IT' });
});

app.use('/', authRoutes);
app.use('/', statsRoutes);
app.use('/', requestRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => console.log('Serveur lancé sur le port ' + PORT));
