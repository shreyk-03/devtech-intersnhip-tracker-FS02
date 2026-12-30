const crypto = require('crypto');
const { pool } = require('../config/db');
const { ALLOWED_DOMAINS } = require('../config/constants');
const { isGenuinePdf, removeUploadedFile } = require('../middleware/uploadMiddleware');

function generateApplicationId() {
  const year = new Date().getFullYear();
  const randomPart = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `INT-${year}-${randomPart}`;
}

function validateApplicationInput(body) {
  const errors = [];

  const fullName = typeof body.full_name === 'string' ? body.full_name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const collegeName = typeof body.college_name === 'string' ? body.college_name.trim() : '';
  const degree = typeof body.degree === 'string' ? body.degree.trim() : '';
  const branch = typeof body.branch === 'string' ? body.branch.trim() : '';
  const domain = typeof body.domain === 'string' ? body.domain.trim() : '';

  const graduationYear = Number(body.graduation_year);
  const cgpa = Number(body.cgpa);

  if (!fullName || fullName.length < 2 || fullName.length > 120) {
    errors.push('full_name is required and must be between 2 and 120 characters.');
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email) || email.length > 150) {
    errors.push('A valid email address is required.');
  }

  const normalizedPhone = phone.replace(/[\s\-()]/g, '');
  if (!normalizedPhone || !/^\+?\d{10,15}$/.test(normalizedPhone)) {
    errors.push('A valid phone number (10 to 15 digits) is required.');
  }

  if (!collegeName || collegeName.length < 2 || collegeName.length > 180) {
    errors.push('college_name is required and must be between 2 and 180 characters.');
  }

  if (!degree || degree.length < 2 || degree.length > 80) {
    errors.push('degree is required and must be between 2 and 80 characters.');
  }

  if (!branch || branch.length < 2 || branch.length > 100) {
    errors.push('branch is required and must be between 2 and 100 characters.');
  }

  if (!Number.isInteger(graduationYear) || graduationYear < 2020 || graduationYear > 2035) {
    errors.push('graduation_year must be a valid integer between 2020 and 2035.');
  }

  if (body.cgpa === undefined || body.cgpa === '' || !Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10) {
    errors.push('cgpa must be a valid number between 0 and 10.');
  }

  if (!ALLOWED_DOMAINS.includes(domain)) {
    errors.push(`domain must be one of: ${ALLOWED_DOMAINS.join(', ')}.`);
  }

  return {
    errors,
    data: {
      fullName,
      email,
      phone: normalizedPhone,
      collegeName,
      degree,
      branch,
      graduationYear,
      cgpa: Number(cgpa.toFixed(2)),
      domain,
    },
  };
}

/**
 * POST /api/applications
 * Registers a student application with a genuine PDF resume.
 */
async function registerApplication(req, res, next) {
  const uploadedPath = req.file ? req.file.path : null;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'PDF resume file is required (field name: resume).',
      });
    }

    const genuinePdf = await isGenuinePdf(uploadedPath);
    if (!genuinePdf) {
      await removeUploadedFile(uploadedPath);
      return res.status(400).json({
        success: false,
        message: 'Uploaded file is not a valid PDF document.',
      });
    }

    const { errors, data } = validateApplicationInput(req.body);
    if (errors.length > 0) {
      await removeUploadedFile(uploadedPath);
      return res.status(400).json({
        success: false,
        message: errors[0],
        errors,
      });
    }

    const resumeFilename = req.file.filename;
    const maxAttempts = 5;
    let applicationId = null;

    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      const candidateId = generateApplicationId();
      try {
        await pool.execute(
          `INSERT INTO applications (
            application_id, full_name, email, phone, college_name,
            degree, branch, graduation_year, cgpa, domain, resume_path, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`,
          [
            candidateId,
            data.fullName,
            data.email,
            data.phone,
            data.collegeName,
            data.degree,
            data.branch,
            data.graduationYear,
            data.cgpa,
            data.domain,
            resumeFilename,
          ]
        );
        applicationId = candidateId;
        break;
      } catch (dbErr) {
        if (dbErr.code === 'ER_DUP_ENTRY' && attempt < maxAttempts - 1) {
          continue;
        }
        throw dbErr;
      }
    }

    return res.status(201).json({
      success: true,
      message: 'Application submitted successfully.',
      data: {
        application_id: applicationId,
        full_name: data.fullName,
        domain: data.domain,
        status: 'Pending',
      },
    });
  } catch (err) {
    await removeUploadedFile(uploadedPath);
    return next(err);
  }
}

/**
 * GET /api/applications/track/:applicationId
 * Publicly tracks an application's status without exposing private academic details or resume files.
 */
async function trackApplication(req, res, next) {
  try {
    const applicationId = (req.params.applicationId || '').trim().toUpperCase();

    if (!/^INT-\d{4}-[A-F0-9]{8}$/.test(applicationId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application ID format. Expected format: INT-YYYY-XXXXXXXX.',
      });
    }

    const [rows] = await pool.execute(
      `SELECT application_id, full_name, domain, status, created_at, updated_at
       FROM applications
       WHERE application_id = ?
       LIMIT 1`,
      [applicationId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No application found with the provided application ID.',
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

module.exports = {
  registerApplication,
  trackApplication,
};
