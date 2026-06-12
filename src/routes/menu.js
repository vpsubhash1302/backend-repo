const express    = require('express');
const router     = express.Router();
const menuItems  = require('../data/menu');

/**
 * GET /api/menu
 * Query params:
 *   category  — filter by category name (case-insensitive)
 *   featured  — "true" returns only featured items
 *   q         — search by name or description
 */
router.get('/', (req, res) => {
  let items = [...menuItems];

  const { category, featured, q } = req.query;

  if (category) {
    items = items.filter(i => i.category.toLowerCase() === category.toLowerCase());
  }

  if (featured === 'true') {
    items = items.filter(i => i.featured);
  }

  if (q) {
    const term = q.toLowerCase();
    items = items.filter(i =>
      i.name.toLowerCase().includes(term) ||
      i.description.toLowerCase().includes(term)
    );
  }

  res.json(items);
});

/**
 * GET /api/menu/:id
 */
router.get('/:id', (req, res) => {
  const item = menuItems.find(i => i.id === parseInt(req.params.id, 10));
  if (!item) return res.status(404).json({ error: 'Menu item not found' });
  res.json(item);
});

/**
 * GET /api/menu/categories/list
 * Returns the distinct category list in display order.
 */
router.get('/categories/list', (req, res) => {
  const categories = [...new Set(menuItems.map(i => i.category))];
  res.json(categories);
});

module.exports = router;