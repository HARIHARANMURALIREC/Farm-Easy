const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { auth, checkRole } = require('../middleware/auth');

// Get all orders (filtered by user role)
router.get('/', auth, async (req, res) => {
  try {
    const whereClause = {};
    if (req.user.role === 'farmer') {
      whereClause.farmerId = req.user.id;
    } else if (req.user.role === 'consumer') {
      whereClause.consumerId = req.user.id;
    } else if (req.user.role === 'logistics') {
      whereClause.logisticsId = req.user.id;
    }

    const orders = await Order.findAll({
      where: whereClause,
      include: [Product],
      order: [['createdAt', 'DESC']]
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get order by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id },
      include: [Product]
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Check if user has permission to view this order
    if (
      order.farmerId !== req.user.id &&
      order.consumerId !== req.user.id &&
      order.logisticsId !== req.user.id
    ) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create new order (consumer only)
router.post('/', [
  auth,
  checkRole(['consumer']),
  body('productId').isInt().withMessage('Valid product ID is required'),
  body('quantity').isFloat({ min: 0 }).withMessage('Valid quantity is required'),
  body('deliveryAddress').trim().notEmpty().withMessage('Delivery address is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { productId, quantity, deliveryAddress } = req.body;

    // Check if product exists and is available
    const product = await Product.findOne({
      where: {
        id: productId,
        status: 'available'
      }
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found or not available' });
    }

    if (product.quantity < quantity) {
      return res.status(400).json({ error: 'Insufficient quantity available' });
    }

    // Calculate total amount
    const totalAmount = product.price * quantity;

    // Create order
    const order = await Order.create({
      productId,
      quantity,
      totalAmount,
      deliveryAddress,
      consumerId: req.user.id,
      farmerId: product.farmerId,
      status: 'pending'
    });

    // Update product quantity
    await product.update({
      quantity: product.quantity - quantity,
      status: product.quantity - quantity === 0 ? 'sold' : 'available'
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update order status
router.patch('/:id/status', [
  auth,
  body('status').isIn(['confirmed', 'in_transit', 'delivered', 'cancelled'])
    .withMessage('Valid status is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const order = await Order.findByPk(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Check permissions based on role
    if (req.user.role === 'farmer' && order.farmerId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }
    if (req.user.role === 'logistics' && order.logisticsId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Update order status
    await order.update({ status: req.body.status });
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Assign logistics provider
router.patch('/:id/assign-logistics', [
  auth,
  checkRole(['farmer']),
  body('logisticsId').isInt().withMessage('Valid logistics provider ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const order = await Order.findOne({
      where: {
        id: req.params.id,
        farmerId: req.user.id
      }
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    await order.update({
      logisticsId: req.body.logisticsId,
      status: 'in_transit'
    });

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 