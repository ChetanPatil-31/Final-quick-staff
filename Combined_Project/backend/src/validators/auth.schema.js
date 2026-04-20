import Joi from 'joi';

export const registerSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().min(2).max(255).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(8).max(64).required(),
    role: Joi.string().valid('client', 'worker').required(),
    phone: Joi.string().regex(/^[0-9]{10}$/).required().messages({
      'string.pattern.base': 'Phone number must be exactly 10 digits.'
    }),
    address: Joi.string().min(5).max(1000).required(),
    bio: Joi.string().allow(null, '').optional(),
    skills: Joi.array().items(Joi.string()).optional(),
    hourly_rate: Joi.number().min(0).optional(),
    availability: Joi.object().unknown(true).optional(),
  }),
});

export const loginSchema = Joi.object({
  body: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),
});

