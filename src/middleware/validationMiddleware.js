const { z } = require('zod');

function validateBody(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: 'Validation error',
        errors: parsed.error.flatten(),
      });
    }
    req.body = parsed.data;
    next();
  };
}

const email = z.string().trim().email().max(100);
const password = z.string().min(6).max(200);

const validateRegister = validateBody(
  z.object({
    name: z.string().trim().min(2).max(100),
    email,
    password,
  })
);

const validateLogin = validateBody(
  z.object({
    email,
    password: z.string().min(1).max(200),
  })
);

const validateVerifyEmail = validateBody(
  z.object({
    email,
    code: z.string().regex(/^\d{6}$/),
  })
);

const validateForgotPassword = validateBody(z.object({ email }));

const validateVerifyOtp = validateBody(
  z.object({
    email,
    otp: z.string().regex(/^\d{6}$/),
  })
);

const validateResetPassword = validateBody(
  z.object({
    email,
    otp: z.string().regex(/^\d{6}$/),
    newPassword: password,
  })
);

const validateUpdateProfile = validateBody(
  z.object({
    name: z.string().trim().min(2).max(100).optional(),
    profileInfo: z.string().max(5000).optional(),
  })
);

const validateChangePassword = validateBody(
  z.object({
    currentPassword: z.string().min(1).max(200),
    newPassword: password,
  })
);

const validateCreateIssue = validateBody(
  z.object({
    title: z.string().trim().min(3).max(200),
    description: z.string().max(10000).optional(),
    // Mobile app currently sends categoryId as either numeric id or a category name (e.g. "Road").
    categoryId: z
      .union([z.coerce.number().int().positive(), z.string().trim().min(1).max(50)])
      .optional(),
    locationName: z.string().trim().max(255).optional(),
    latitude: z.coerce.number().min(-90).max(90).optional(),
    longitude: z.coerce.number().min(-180).max(180).optional(),
  })
);

const validateUpdateIssueStatus = validateBody(
  z.object({
    status: z.enum(['pending', 'in_progress', 'fixed']),
    adminNote: z.string().max(20000).optional(),
    publicComment: z.string().max(20000).optional(),
  })
);

const validateCategoryName = validateBody(
  z.object({
    name: z.string().trim().min(2).max(50),
  })
);

const validateCreateAdmin = validateBody(
  z.object({
    name: z.string().trim().min(2).max(100),
    email,
    password,
    role: z.enum(['admin', 'super_admin']).optional(),
  })
);

module.exports = {
  validateBody,
  validateRegister,
  validateLogin,
  validateVerifyEmail,
  validateForgotPassword,
  validateVerifyOtp,
  validateResetPassword,
  validateUpdateProfile,
  validateChangePassword,
  validateCreateIssue,
  validateUpdateIssueStatus,
  validateCategoryName,
  validateCreateAdmin,
};