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

const pgPool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));

app.use(session({
  store: new pgSession({ pool: pgPool }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 24 } // 24h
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
app.listen(PORT, () => console.log(`Serveur lancé sur http://localhost:${PORT}`));
