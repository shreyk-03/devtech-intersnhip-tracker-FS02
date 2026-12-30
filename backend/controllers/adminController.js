const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const { ALLOWED_DOMAINS, ALLOWED_STATUSES, UPLOADS_DIR } = require('../config/constants');

function parsePositiveId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

/**
 * POST /api/admin/login
 */
async function loginAdmin(req, res, next) {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const [rows] = await pool.execute(
      'SELECT id, name, email, password_hash FROM admins WHERE email = ? LIMIT 1',
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const admin = rows[0];
    const passwordMatches = await bcrypt.compare(password, admin.password_hash);

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = jwt.sign(
      { id: admin.id, email: admin.email, name: admin.name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: {
        token,
        admin: {
          id: admin.id,
          name: admin.name,
          email: admin.email,
        },
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/admin/applications
 * Supports ?search=, ?domain=, and ?status= query filters.
 */
async function getAllApplications(req, res, next) {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const domain = typeof req.query.domain === 'string' ? req.query.domain.trim() : '';
    const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';

    if (domain && !ALLOWED_DOMAINS.includes(domain)) {
      return res.status(400).json({
        success: false,
        message: `Invalid domain filter. Allowed values: ${ALLOWED_DOMAINS.join(', ')}.`,
      });
    }

    if (status && !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status filter. Allowed values: ${ALLOWED_STATUSES.join(', ')}.`,
      });
    }

    const conditions = [];
    const params = [];

    if (search) {
      conditions.push('(full_name LIKE ? OR email LIKE ? OR application_id LIKE ?)');
      const likeTerm = `%${search}%`;
      params.push(likeTerm, likeTerm, likeTerm);
    }

    if (domain) {
      conditions.push('domain = ?');
      params.push(domain);
    }

    if (status) {
      conditions.push('status = ?');
      params.push(status);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.execute(
      `SELECT id, application_id, full_name, email, phone, college_name,
              degree, branch, graduation_year, cgpa, domain, status,
              created_at, updated_at
       FROM applications
       ${whereClause}
       ORDER BY created_at DESC, id DESC`,
      params
    );

    return res.status(200).json({
      success: true,
      count: rows.length,
      data: rows,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/admin/applications/:id
 */
async function getApplicationById(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application record ID.',
      });
    }

    const [rows] = await pool.execute(
      `SELECT id, application_id, full_name, email, phone, college_name,
              degree, branch, graduation_year, cgpa, domain, resume_path,
              status, created_at, updated_at
       FROM applications
       WHERE id = ?
       LIMIT 1`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    return res.status(200).json({
      success: true,
      data: rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/admin/applications/:id/status
 */
async function updateApplicationStatus(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application record ID.',
      });
    }

    const status = typeof req.body.status === 'string' ? req.body.status.trim() : '';
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(', ')}.`,
      });
    }

    const [result] = await pool.execute(
      'UPDATE applications SET status = ? WHERE id = ?',
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    const [rows] = await pool.execute(
      `SELECT id, application_id, full_name, email, domain, status, updated_at
       FROM applications
       WHERE id = ?
       LIMIT 1`,
      [id]
    );

    return res.status(200).json({
      success: true,
      message: 'Application status updated successfully.',
      data: rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/admin/stats
 */
async function getDashboardStats(_req, res, next) {
  try {
    const [statusRows] = await pool.execute(
      'SELECT status, COUNT(*) AS count FROM applications GROUP BY status'
    );
    const [domainRows] = await pool.execute(
      'SELECT domain, COUNT(*) AS count FROM applications GROUP BY domain'
    );

    const byStatus = {};
    for (const status of ALLOWED_STATUSES) {
      byStatus[status] = 0;
    }
    let total = 0;
    for (const row of statusRows) {
      byStatus[row.status] = Number(row.count);
      total += Number(row.count);
    }

    const byDomain = {};
    for (const domain of ALLOWED_DOMAINS) {
      byDomain[domain] = 0;
    }
    for (const row of domainRows) {
      byDomain[row.domain] = Number(row.count);
    }

    return res.status(200).json({
      success: true,
      data: {
        total,
        byStatus,
        byDomain,
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/admin/applications/:id/resume
 * Securely streams the PDF resume for inline viewing or download (?download=true).
 */
async function getApplicationResume(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application record ID.',
      });
    }

    const [rows] = await pool.execute(
      'SELECT application_id, resume_path FROM applications WHERE id = ? LIMIT 1',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    const safeFilename = path.basename(rows[0].resume_path);
    const resolvedPath = path.resolve(UPLOADS_DIR, safeFilename);

    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid resume file path.',
      });
    }

    try {
      await fs.promises.access(resolvedPath, fs.constants.R_OK);
    } catch {
      return res.status(404).json({
        success: false,
        message: 'Resume file not found on server.',
      });
    }

    const disposition = req.query.download === 'true' ? 'attachment' : 'inline';
    const downloadName = `${rows[0].application_id}-resume.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `${disposition}; filename="${downloadName}"`);

    return res.sendFile(resolvedPath);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  loginAdmin,
  getAllApplications,
  getApplicationById,
  updateApplicationStatus,
  getDashboardStats,
  getApplicationResume,
};
