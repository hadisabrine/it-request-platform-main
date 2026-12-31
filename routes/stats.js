const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { requireAuth } = require('../controllers/middleware');

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

function toCountMap(groupByResult, key, labels) {
  const map = {};
  labels.forEach(label => { map[label] = 0; });
  groupByResult.forEach(row => {
    map[row[key]] = row._count._all;
  });
  return map;
}

router.get('/stats', requireAuth, async (req, res) => {
  const isStaff = ['TECHNICIAN', 'ADMIN'].includes(req.session.role);
  const where = isStaff ? {} : { userId: req.session.userId };

  try {
    const total = await prisma.request.count({ where });

    const statusGroups = await prisma.request.groupBy({
      by: ['status'],
      where,
      _count: { _all: true }
    });

    const priorityGroups = await prisma.request.groupBy({
      by: ['priority'],
      where,
      _count: { _all: true }
    });

    const categoryGroups = await prisma.request.groupBy({
      by: ['category'],
      where,
      _count: { _all: true }
    });

    const byStatus = toCountMap(statusGroups, 'status', STATUSES);
    const byPriority = toCountMap(priorityGroups, 'priority', PRIORITIES);

    const byCategory = {};
    categoryGroups.forEach(row => {
      byCategory[row.category] = row._count._all;
    });

    const resolvedCount = byStatus.RESOLVED + byStatus.CLOSED;
    const resolutionRate = total > 0 ? Math.round((resolvedCount / total) * 100) : 0;

    res.render('stats', {
      isStaff,
      total,
      byStatus,
      byPriority,
      byCategory,
      resolutionRate
    });
  } catch (err) {
    console.error(err);
    res.render('stats', {
      isStaff,
      total: 0,
      byStatus: { OPEN: 0, IN_PROGRESS: 0, RESOLVED: 0, CLOSED: 0 },
      byPriority: { LOW: 0, MEDIUM: 0, HIGH: 0, URGENT: 0 },
      byCategory: {},
      resolutionRate: 0
    });
  }
});

module.exports = router;