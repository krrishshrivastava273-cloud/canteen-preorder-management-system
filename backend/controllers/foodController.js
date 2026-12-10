const Food = require('../models/Food');

/**
 * @desc    Get all food items (supports category, availability, search filters)
 * @route   GET /api/foods
 * @access  Public
 */
const getAllFoods = async (req, res, next) => {
  try {
    const { category, availability, search } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (availability !== undefined) {
      filter.availability = availability === 'true';
    }

    if (search && search.trim()) {
      filter.$or = [
        { name: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const foods = await Food.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Food items retrieved successfully',
      count: foods.length,
      foods,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single food item by ID
 * @route   GET /api/foods/:id
 * @access  Public
 */
const getFoodById = async (req, res, next) => {
  try {
    const food = await Food.findById(req.params.id);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: 'Food item not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Food item retrieved successfully',
      food,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add a new food item
 * @route   POST /api/foods
 * @access  Private/Admin
 */
const createFood = async (req, res, next) => {
  try {
    const { name, description, price, category, image, availability } = req.body;

    const food = await Food.create({
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      category,
      ...(image !== undefined && { image: image.trim() }),
      availability: availability !== undefined ? availability : true,
    });

    return res.status(201).json({
      success: true,
      message: 'Food item created successfully',
      food,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update food item details (name, price, availability, etc.)
 * @route   PUT /api/foods/:id
 * @access  Private/Admin
 */
const updateFood = async (req, res, next) => {
  try {
    const { name, description, price, category, image, availability } = req.body;
    const updates = {};

    if (name !== undefined) updates.name = name.trim();
    if (description !== undefined) updates.description = description.trim();
    if (price !== undefined) updates.price = Number(price);
    if (category !== undefined) updates.category = category;
    if (image !== undefined) updates.image = image.trim();
    if (availability !== undefined) updates.availability = availability;

    const food = await Food.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!food) {
      return res.status(404).json({
        success: false,
        message: 'Food item not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Food item updated successfully',
      food,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a food item
 * @route   DELETE /api/foods/:id
 * @access  Private/Admin
 */
const deleteFood = async (req, res, next) => {
  try {
    const food = await Food.findByIdAndDelete(req.params.id);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: 'Food item not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Food item deleted successfully',
      food,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllFoods,
  getFoodById,
  createFood,
  updateFood,
  deleteFood,
};
