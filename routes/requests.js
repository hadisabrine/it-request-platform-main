const { suggestClassification } = require('../controllers/aiController');
const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { requireAuth, requireRole } = require('../controllers/middleware');

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// Afficher le formulaire de création
router.get('/requests/new', requireAuth, (req, res) => {
  res.render('requests-new', { error: null });
});
router.post('/requests/suggest', requireAuth, async (req, res) => {
  const { title, description } = req.body;

  if (!title || !description) {
    return res.status(400).json({ error: 'Titre et description requis.' });
  }

  try {
    const suggestion = await suggestClassification(title, description);
    res.json(suggestion);
  } catch (err) {
    console.error('Erreur suggestion IA:', err);
    res.status(500).json({ error: "La suggestion IA n'est pas disponible pour le moment." });
  }
});
// Traiter la création d'une demande
router.post('/requests', requireAuth, async (req, res) => {
  const { title, description, category, priority } = req.body;
  try {
    await prisma.request.create({
      data: {
        title,
        description,
        category,
        priority,
        userId: req.session.userId
      }
    });
    res.redirect('/requests?created=1');
  } catch (err) {
    console.error(err);
    res.render('requests-new', { error: 'Une erreur est survenue.' });
  }
});

// Lister les demandes accessibles au compte (avec filtres optionnels)
router.get('/requests', requireAuth, async (req, res) => {
  const { status, priority, category } = req.query;
  const isStaff = ['TECHNICIAN', 'ADMIN'].includes(req.session.role);
  const where = isStaff ? {} : { userId: req.session.userId };
  if (status) where.status = status;
  if (priority) where.priority = priority;
  if (category) where.category = category;

  try {
    const requests = await prisma.request.findMany({
      where,
      include: { user: true },
      orderBy: { createdAt: 'desc' }
    });
    res.render('requests-list', {
      requests,
      role: req.session.role,
      isStaff,
      isMine: !isStaff,
      filters: { status, priority, category }
    });
  } catch (err) {
    console.error(err);
    res.render('requests-list', {
      requests: [], role: req.session.role, isStaff, isMine: !isStaff, filters: { status, priority, category }
    });
  }
});

// Voir uniquement ses propres demandes
router.get('/requests/mine', requireAuth, async (req, res) => {
  const isStaff = ['TECHNICIAN', 'ADMIN'].includes(req.session.role);
  try {
    const requests = await prisma.request.findMany({
      where: { userId: req.session.userId },
      include: { user: true },
      orderBy: { createdAt: 'desc' }
    });
    res.render('requests-list', {
      requests,
      role: req.session.role,
      isStaff,
      isMine: true,
      filters: {}
    });
  } catch (err) {
    console.error(err);
    res.render('requests-list', {
      requests: [], role: req.session.role, isStaff, isMine: true, filters: {}
    });
  }
});
// Changer le statut d'une demande (technicien ou admin uniquement)
router.post('/requests/:id/status', requireAuth, requireRole('TECHNICIAN', 'ADMIN'), async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    await prisma.request.update({
      where: { id: parseInt(id) },
      data: { status }
    });
    res.redirect('/requests?created=1');
  } catch (err) {
    console.error(err);
    res.redirect('/requests?created=1');
  }
});

module.exports = router;