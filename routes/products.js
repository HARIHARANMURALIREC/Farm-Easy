const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Product = require('../models/Product');
const { auth, checkRole } = require('../middleware/auth');

// Get all products
router.get('/', async (req, res) => {
  try {
    const products = await Product.findAll({
      where: { status: 'available' }
    });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get product by ID
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create new product (farmer only)
router.post('/', [
  auth,
  checkRole(['farmer']),
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('quantity').isFloat({ min: 0 }).withMessage('Valid quantity is required'),
  body('price').isFloat({ min: 0 }).withMessage('Valid price is required'),
  body('grade').isIn(['A', 'B', 'C']).withMessage('Valid grade is required'),
  body('harvestDate').isISO8601().withMessage('Valid harvest date is required'),
  body('expiryDate').isISO8601().withMessage('Valid expiry date is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const product = await Product.create({
      ...req.body,
      farmerId: req.user.id
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update product (farmer only)
router.put('/:id', [
  auth,
  checkRole(['farmer']),
  body('name').optional().trim().notEmpty(),
  body('quantity').optional().isFloat({ min: 0 }),
  body('price').optional().isFloat({ min: 0 }),
  body('grade').optional().isIn(['A', 'B', 'C']),
  body('status').optional().isIn(['available', 'sold', 'in_transit'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const product = await Product.findOne({
      where: {
        id: req.params.id,
        farmerId: req.user.id
      }
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    await product.update(req.body);
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete product (farmer only)
router.delete('/:id', [auth, checkRole(['farmer'])], async (req, res) => {
  try {
    const product = await Product.findOne({
      where: {
        id: req.params.id,
        farmerId: req.user.id
      }
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    await product.destroy();
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 