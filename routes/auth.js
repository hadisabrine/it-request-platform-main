const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// Afficher le formulaire d'inscription
router.get('/register', (req, res) => {
  res.render('register', { error: null });
});

// Traiter l'inscription
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.render('register', { error: 'Cet email est déjà utilisé.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: { name, email, password: hashedPassword }
    });

    res.redirect('/login');
  } catch (err) {
    console.error(err);
    res.render('register', { error: 'Une erreur est survenue.' });
  }
});

// Afficher le formulaire de connexion
router.get('/login', (req, res) => {
  res.render('login', { error: null });
});

// Traiter la connexion
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.render('login', { error: 'Email ou mot de passe incorrect.' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.render('login', { error: 'Email ou mot de passe incorrect.' });
    }

    req.session.userId = user.id;
    req.session.role = user.role;

    res.redirect('/requests');
  } catch (err) {
    console.error(err);
    res.render('login', { error: 'Une erreur est survenue.' });
  }
});

// Déconnexion
router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

module.exports = router;