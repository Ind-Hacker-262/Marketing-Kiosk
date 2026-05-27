const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const prisma = new PrismaClient();
const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key';

// Middleware to authenticate
const authenticate = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Access denied' });
  try {
    const verified = jwt.verify(token, JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ error: 'Invalid token' });
  }
};

const requireAdmin = async (req, res, next) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user || (user.role !== 'admin' && user.role !== 'sysadmin')) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

// --- AUTH ROUTES ---
app.post('/api/auth/register', async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { username, email, passwordHash }
    });
    res.json({ message: 'User created' });
  } catch (error) {
    res.status(400).json({ error: 'Username or email already exists' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } }) || await prisma.user.findUnique({ where: { username: email } });
  
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET);
  res.json({ token, user: { id: user.id, username: user.username, email: user.email, role: user.role, points: user.rewardPoints } });
});

// --- SHOP ROUTES ---
app.get('/api/products', async (req, res) => {
  const products = await prisma.product.findMany();
  res.json(products);
});

app.get('/api/products/:id', async (req, res) => {
  const product = await prisma.product.findUnique({ where: { id: parseInt(req.params.id) } });
  res.json(product);
});

// --- CHECKOUT ROUTES ---
app.get('/api/addresses', authenticate, async (req, res) => {
  const addresses = await prisma.address.findMany({ where: { userId: req.user.id } });
  res.json(addresses);
});

app.post('/api/checkout', authenticate, async (req, res) => {
  const { cartItems, address, referrerId } = req.body;
  
  let addressId = address.id;
  if (!addressId) {
    const newAddress = await prisma.address.create({
      data: {
        userId: req.user.id,
        ...address
      }
    });
    addressId = newAddress.id;
  }
  
  // Calculate total
  let totalAmount = 0;
  const orderItemsData = [];
  for (const item of cartItems) {
    const p = await prisma.product.findUnique({ where: { id: parseInt(item.productId) } });
    totalAmount += p.price * item.quantity;
    orderItemsData.push({
      productId: p.id,
      quantity: item.quantity,
      priceAtPurchase: p.price
    });
  }

  // Create Order
  const order = await prisma.order.create({
    data: {
      userId: req.user.id,
      addressId,
      totalAmount,
      paymentStatus: 'Completed',
      stripeChargeId: 'mock_ch_' + Date.now(),
      items: { create: orderItemsData }
    }
  });

  // Handle Rewards
  let rewardPoints = 10;
  if (referrerId && parseInt(referrerId) !== req.user.id) {
    const referrer = await prisma.user.findUnique({ where: { id: parseInt(referrerId) } });
    if (referrer) {
      await prisma.user.update({
        where: { id: referrer.id },
        data: { rewardPoints: { increment: 10 } }
      });
      await prisma.promotion.create({
        data: {
          referrerId: referrer.id,
          buyerId: req.user.id,
          productId: parseInt(cartItems[0].productId),
          pointsEarned: 10
        }
      });
    }
  }

  await prisma.user.update({
    where: { id: req.user.id },
    data: { rewardPoints: { increment: 10 } }
  });

  res.json({ message: 'Order successful', orderId: order.id });
});

// --- USER DASHBOARD ROUTES ---
app.get('/api/user/me', authenticate, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    include: {
      orders: { include: { items: { include: { product: true } } }, orderBy: { createdAt: 'desc' } },
      promotions: { include: { product: true, buyer: { select: { username: true } } }, orderBy: { timestamp: 'desc' } }
    }
  });
  res.json(user);
});

// --- ADMIN ROUTES ---
app.post('/api/admin/products', authenticate, requireAdmin, async (req, res) => {
  const product = await prisma.product.create({
    data: {
      ...req.body,
      price: parseFloat(req.body.price),
      addedBy: req.user.id
    }
  });
  res.json(product);
});

app.get('/api/admin/stats', authenticate, requireAdmin, async (req, res) => {
  const orders = await prisma.order.findMany();
  const promotions = await prisma.promotion.findMany();
  const products = await prisma.product.findMany();
  res.json({ orders, promotions, products });
});

if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5001;
  app.listen(PORT, async () => {
    console.log(`Server running on port ${PORT}`);
  });
}
module.exports = app;
