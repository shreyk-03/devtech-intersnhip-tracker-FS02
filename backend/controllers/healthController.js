const { checkDatabaseConnection } = require('../config/db');

/**
 * GET /api/health
 * Checks server and MySQL database availability.
 */
async function getHealth(_req, res) {
  try {
    await checkDatabaseConnection();
    return res.status(200).json({
      success: true,
      status: 'ok',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(503).json({
      success: false,
      status: 'error',
      database: 'disconnected',
      message: 'Database connection failed.',
    });
  }
}

module.exports = {
  getHealth,
};
