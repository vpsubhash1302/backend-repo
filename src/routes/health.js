const express = require('express');
const router  = express.Router();

const START_TIME = Date.now();

/**
 * GET /api/health
 * Used by Kubernetes liveness and readiness probes.
 */
router.get('/', (req, res) => {
  res.json({
    status:  'ok',
    service: 'restaurant-backend',
    uptime:  `${Math.floor((Date.now() - START_TIME) / 1000)}s`,
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;