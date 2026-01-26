const express = require('express');
const router = express.Router();
const { check, validationResult } = require('express-validator');
const Product = require('../models/Product');
const auth = require('../middleware/auth');

// @route   GET api/products
// @desc    Get all products
// @access  Public
router.get('/', async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        res.json(products);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/products/:id
// @desc    Get product by ID
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        
        if (!product) {
            return res.status(404).json({ msg: 'Product not found' });
        }
        
        res.json(product);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Product not found' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   POST api/products
// @desc    Create a product
// @access  Private/Admin
router.post(
    '/',
    [
        auth,
        auth.admin,
        [
            check('name', 'Name is required').not().isEmpty(),
            check('description', 'Description is required').not().isEmpty(),
            check('price', 'Please include a valid price').isNumeric(),
            check('category', 'Please include a valid category').isIn(['laptop', 'smartphone', 'tablet', 'accessory', 'other']),
            check('stock', 'Stock must be a number').isNumeric()
        ]
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const {
            name,
            description,
            price,
            category,
            stock,
            imageUrl,
            specifications,
            isFeatured
        } = req.body;

        try {
            const newProduct = new Product({
                name,
                description,
                price,
                category,
                stock,
                imageUrl: imageUrl || 'https://via.placeholder.com/300',
                specifications: specifications || {},
                isFeatured: isFeatured || false
            });

            const product = await newProduct.save();
            res.json(product);
        } catch (err) {
            console.error(err.message);
            res.status(500).send('Server Error');
        }
    }
);

// @route   PUT api/products/:id
// @desc    Update a product
// @access  Private/Admin
router.put(
    '/:id',
    [
        auth,
        auth.admin,
        [
            check('name', 'Name is required').not().isEmpty(),
            check('description', 'Description is required').not().isEmpty(),
            check('price', 'Please include a valid price').isNumeric(),
            check('category', 'Please include a valid category').isIn(['laptop', 'smartphone', 'tablet', 'accessory', 'other']),
            check('stock', 'Stock must be a number').isNumeric()
        ]
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const {
            name,
            description,
            price,
            category,
            stock,
            imageUrl,
            specifications,
            isFeatured
        } = req.body;

        // Build product object
        const productFields = {};
        if (name) productFields.name = name;
        if (description) productFields.description = description;
        if (price) productFields.price = price;
        if (category) productFields.category = category;
        if (stock !== undefined) productFields.stock = stock;
        if (imageUrl) productFields.imageUrl = imageUrl;
        if (specifications) productFields.specifications = specifications;
        if (isFeatured !== undefined) productFields.isFeatured = isFeatured;

        try {
            let product = await Product.findById(req.params.id);

            if (!product) {
                return res.status(404).json({ msg: 'Product not found' });
            }

            product = await Product.findByIdAndUpdate(
                req.params.id,
                { $set: productFields },
                { new: true }
            );

            res.json(product);
        } catch (err) {
            console.error(err.message);
            if (err.kind === 'ObjectId') {
                return res.status(404).json({ msg: 'Product not found' });
            }
            res.status(500).send('Server Error');
        }
    }
);

// @route   DELETE api/products/:id
// @desc    Delete a product
// @access  Private/Admin
router.delete('/:id', [auth, auth.admin], async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ msg: 'Product not found' });
        }

        await product.remove();

        res.json({ msg: 'Product removed' });
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Product not found' });
        }
        res.status(500).send('Server Error');
    }
});

module.exports = router;
