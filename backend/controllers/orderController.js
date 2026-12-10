const Food = require('../models/Food');
const Order = require('../models/Order');

/**
 * @desc    Place a new pre-order (backend calculates total price from DB)
 * @route   POST /api/orders
 * @access  Private/Student
 */
const placeOrder = async (req, res, next) => {
  try {
    const { items } = req.body;

    // Combine duplicate foodId entries in the same order
    const mergedMap = new Map();
    for (const item of items) {
      const id = String(item.foodId);
      const qty = Number(item.quantity);
      mergedMap.set(id, (mergedMap.get(id) || 0) + qty);
    }

    const foodIds = Array.from(mergedMap.keys());
    const foods = await Food.find({ _id: { $in: foodIds } });
    const foodMap = new Map(foods.map((f) => [f._id.toString(), f]));

    const orderItems = [];
    let totalQuantity = 0;
    let totalPrice = 0;

    for (const [foodId, quantity] of mergedMap.entries()) {
      const food = foodMap.get(foodId);

      if (!food) {
        return res.status(404).json({
          success: false,
          message: `Food item not found with ID: ${foodId}`,
        });
      }

      if (!food.availability) {
        return res.status(400).json({
          success: false,
          message: `Food item '${food.name}' is currently unavailable for ordering`,
        });
      }

      const lineTotal = Number((food.price * quantity).toFixed(2));
      totalQuantity += quantity;
      totalPrice = Number((totalPrice + lineTotal).toFixed(2));

      orderItems.push({
        foodId: food._id,
        name: food.name,
        price: food.price,
        quantity,
      });
    }

    const order = await Order.create({
      userId: req.user._id,
      items: orderItems,
      quantity: totalQuantity,
      totalPrice,
      status: 'Pending',
    });

    const populatedOrder = await Order.findById(order._id)
      .populate('userId', 'name email role')
      .populate('items.foodId', 'name category price image availability');

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      order: populatedOrder,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get orders (students see only their own; admins see all orders)
 * @route   GET /api/orders
 * @access  Private (Student / Admin)
 */
const getOrders = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { userId: req.user._id };

    if (req.query.status && req.query.status !== 'All') {
      filter.status = req.query.status;
    }

    const orders = await Order.find(filter)
      .populate('userId', 'name email role')
      .populate('items.foodId', 'name category price image availability')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Orders retrieved successfully',
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single order by ID
 * @route   GET /api/orders/:id
 * @access  Private (Owner Student or Admin)
 */
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('userId', 'name email role')
      .populate('items.foodId', 'name category price image availability');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    const isOwner = order.userId && order.userId._id.toString() === req.user._id.toString();
    if (req.user.role !== 'admin' && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own orders.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Order retrieved successfully',
      order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update order status
 * @route   PUT /api/orders/:id
 * @access  Private/Admin
 */
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    order.status = status;
    await order.save();

    const updatedOrder = await Order.findById(order._id)
      .populate('userId', 'name email role')
      .populate('items.foodId', 'name category price image availability');

    return res.status(200).json({
      success: true,
      message: `Order status updated to '${status}'`,
      order: updatedOrder,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel an eligible order (Pending or Accepted)
 * @route   DELETE /api/orders/:id
 * @access  Private (Owner Student or Admin)
 */
const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    const isOwner = order.userId.toString() === req.user._id.toString();
    if (req.user.role !== 'admin' && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only cancel your own orders.',
      });
    }

    if (order.status === 'Cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Order is already cancelled',
      });
    }

    if (!['Pending', 'Accepted'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled because its status is '${order.status}'`,
      });
    }

    order.status = 'Cancelled';
    await order.save();

    const cancelledOrder = await Order.findById(order._id)
      .populate('userId', 'name email role')
      .populate('items.foodId', 'name category price image availability');

    return res.status(200).json({
      success: true,
      message: 'Order cancelled successfully',
      order: cancelledOrder,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  placeOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
};
