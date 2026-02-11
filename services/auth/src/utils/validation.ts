import Joi from 'joi';
import { UserRegistrationRequest, UserLoginRequest, ForgotPasswordRequest, ResetPasswordRequest } from '../types/auth.types';

// Password validation schema
const passwordSchema = Joi.string()
  .min(8)
  .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
  .required()
  .messages({
    'string.min': 'Password must be at least 8 characters long',
    'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
    'any.required': 'Password is required'
  });

// Email validation schema
const emailSchema = Joi.string()
  .email()
  .required()
  .messages({
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required'
  });

// Phone validation schema (optional)
const phoneSchema = Joi.string()
  .pattern(/^\+?[1-9]\d{1,14}$/)
  .optional()
  .messages({
    'string.pattern.base': 'Please provide a valid phone number'
  });

// User type validation
const userTypeSchema = Joi.string()
  .valid('customer', 'business')
  .required()
  .messages({
    'any.only': 'User type must be either customer or business',
    'any.required': 'User type is required'
  });

// Registration validation schema
export const registrationSchema = Joi.object<UserRegistrationRequest>({
  email: emailSchema,
  password: passwordSchema,
  firstName: Joi.string().min(2).max(50).required().messages({
    'string.min': 'First name must be at least 2 characters long',
    'string.max': 'First name cannot exceed 50 characters',
    'any.required': 'First name is required'
  }),
  lastName: Joi.string().min(2).max(50).required().messages({
    'string.min': 'Last name must be at least 2 characters long',
    'string.max': 'Last name cannot exceed 50 characters',
    'any.required': 'Last name is required'
  }),
  phone: phoneSchema,
  userType: userTypeSchema,
  businessName: Joi.when('userType', {
    is: 'business',
    then: Joi.string().min(2).max(100).required().messages({
      'string.min': 'Business name must be at least 2 characters long',
      'string.max': 'Business name cannot exceed 100 characters',
      'any.required': 'Business name is required for business accounts'
    }),
    otherwise: Joi.optional()
  }),
  businessPhone: Joi.when('userType', {
    is: 'business',
    then: phoneSchema,
    otherwise: Joi.optional()
  })
});

// Login validation schema
export const loginSchema = Joi.object<UserLoginRequest>({
  email: emailSchema,
  password: Joi.string().required().messages({
    'any.required': 'Password is required'
  }),
  userType: userTypeSchema
});

// Forgot password validation schema
export const forgotPasswordSchema = Joi.object<ForgotPasswordRequest>({
  email: emailSchema,
  userType: userTypeSchema
});

// Reset password validation schema
export const resetPasswordSchema = Joi.object<ResetPasswordRequest>({
  email: emailSchema,
  confirmationCode: Joi.string().length(6).pattern(/^\d+$/).required().messages({
    'string.length': 'Confirmation code must be 6 digits',
    'string.pattern.base': 'Confirmation code must contain only numbers',
    'any.required': 'Confirmation code is required'
  }),
  newPassword: passwordSchema,
  userType: userTypeSchema
});

// Validation helper function
export const validateInput = <T>(schema: Joi.ObjectSchema<T>, data: unknown): { isValid: boolean; error?: string; value?: T } => {
  const { error, value } = schema.validate(data, { abortEarly: false });
  
  if (error) {
    const errorMessage = error.details.map((detail: Joi.ValidationErrorItem) => detail.message).join(', ');
    return { isValid: false, error: errorMessage };
  }
  
  return { isValid: true, value };
};

// Email format validation
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Password strength validation
export const isStrongPassword = (password: string): boolean => {
  const minLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[@$!%*?&]/.test(password);
  
  return minLength && hasUppercase && hasLowercase && hasNumbers && hasSpecialChar;
}; 