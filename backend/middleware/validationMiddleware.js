const mongoose = require('mongoose');
const { ORDER_STATUSES } = require('../models/Order');

const ALLOWED_CATEGORIES = ['Breakfast', 'Snacks', 'Meals', 'Beverages', 'Desserts', 'Fast Food'];
const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const sendValidationError = (res, message, errors = []) => {
  return res.status(400).json({
    success: false,
    message,
    errors: errors.length > 0 ? errors : [message],
  });
};

/**
 * 2. Validation Middleware
 * Validates incoming user, food, order, and ObjectId parameters.
 */
const validateRegister = (req, res, next) => {
  const { name, email, password, role } = req.body;
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push('Name is required and must be at least 2 characters long');
  }

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.push('A valid email address is required');
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    errors.push('Password is required and must be at least 6 characters long');
  }

  if (role !== undefined && !['student', 'admin'].includes(role)) {
    errors.push('Role must be either student or admin');
  }

  if (errors.length > 0) {
    return sendValidationError(res, errors[0], errors);
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.push('A valid email address is required');
  }

  if (!password || typeof password !== 'string' || password.length === 0) {
    errors.push('Password is required');
  }

  if (errors.length > 0) {
    return sendValidationError(res, errors[0], errors);
  }

  next();
};

const validateFoodCreate = (req, res, next) => {
  const { name, description, price, category, availability } = req.body;
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push('Food name is required and must be at least 2 characters long');
  }

  if (!description || typeof description !== 'string' || description.trim().length < 3) {
    errors.push('Food description is required and must be at least 3 characters long');
  }

  const numericPrice = Number(price);
  if (price === undefined || price === null || price === '' || Number.isNaN(numericPrice) || numericPrice <= 0) {
    errors.push('Food price is required and must be a number greater than 0');
  }

  if (!category || !ALLOWED_CATEGORIES.includes(category)) {
    errors.push(`Category is required and must be one of: ${ALLOWED_CATEGORIES.join(', ')}`);
  }

  if (availability !== undefined && typeof availability !== 'boolean') {
    errors.push('Availability must be a boolean value (true or false)');
  }

  if (errors.length > 0) {
    return sendValidationError(res, errors[0], errors);
  }

  next();
};

const validateFoodUpdate = (req, res, next) => {
  const { name, description, price, category, image, availability } = req.body;
  const errors = [];

  const hasUpdatableField = [name, description, price, category, image, availability].some(
    (field) => field !== undefined
  );

  if (!hasUpdatableField) {
    return sendValidationError(res, 'At least one food field must be provided for update');
  }

  if (name !== undefined && (typeof name !== 'string' || name.trim().length < 2)) {
    errors.push('Food name must be at least 2 characters long');
  }

  if (description !== undefined && (typeof description !== 'string' || description.trim().length < 3)) {
    errors.push('Food description must be at least 3 characters long');
  }

  if (price !== undefined) {
    const numericPrice = Number(price);
    if (price === '' || price === null || Number.isNaN(numericPrice) || numericPrice <= 0) {
      errors.push('Food price must be a number greater than 0');
    }
  }

  if (category !== undefined && !ALLOWED_CATEGORIES.includes(category)) {
    errors.push(`Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}`);
  }

  if (availability !== undefined && typeof availability !== 'boolean') {
    errors.push('Availability must be a boolean value (true or false)');
  }

  if (errors.length > 0) {
    return sendValidationError(res, errors[0], errors);
  }

  next();
};

const validateOrderCreate = (req, res, next) => {
  let { items, foodId, quantity } = req.body;
  const errors = [];

  // Normalize single-item payload { foodId, quantity } into items array
  if (!items && foodId) {
    items = [{ foodId, quantity: quantity ?? 1 }];
    req.body.items = items;
  }

  if (!Array.isArray(items) || items.length === 0) {
    return sendValidationError(res, 'Order must contain a non-empty items array');
  }

  items.forEach((item, index) => {
    if (!item || typeof item !== 'object') {
      errors.push(`Item at index ${index} must be an object`);
      return;
    }

    if (!item.foodId || !mongoose.Types.ObjectId.isValid(item.foodId)) {
      errors.push(`Invalid or missing foodId at item index ${index}`);
    }

    const qty = Number(item.quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      errors.push(`Quantity at item index ${index} must be an integer of at least 1`);
    }
  });

  if (errors.length > 0) {
    return sendValidationError(res, errors[0], errors);
  }

  next();
};

const validateOrderStatus = (req, res, next) => {
  const { status } = req.body;

  if (!status || !ORDER_STATUSES.includes(status)) {
    return sendValidationError(
      res,
      `Invalid status. Allowed statuses: ${ORDER_STATUSES.join(', ')}`
    );
  }

  next();
};

const validateObjectId = (paramName = 'id') => (req, res, next) => {
  const id = req.params[paramName];
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return sendValidationError(res, `Invalid MongoDB ID format for '${paramName}'`);
  }
  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateFoodCreate,
  validateFoodUpdate,
  validateOrderCreate,
  validateOrderStatus,
  validateObjectId,
  ALLOWED_CATEGORIES,
};
