// ============================================================
// Agent 2 & 4: Express Server Entry Point
// ============================================================

const express = require('express');
const cors = require('cors');
const path = require('path');
const errorHandler = require('./middleware/errorHandler');

const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/orders');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middleware ---
app.use(cors());
app.use(express.json());

// --- Serve Static Frontend ---
app.use(express.static(path.join(__dirname, '..', 'public')));

// --- API Routes ---
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

// --- SPA Fallback ---
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
  }
});

// --- Error Handling ---
app.use(errorHandler);

// --- Start Server ---
const startServer = (port) => {
  const server = app.listen(port, () => {
    console.log(`\n  🛒  FreshCart Grocery App is running!`);
    console.log(`  ➜  Local:  http://localhost:${port}`);
    console.log(`  ➜  API:    http://localhost:${port}/api/products\n`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`  ⚠️  Port ${port} is in use, trying ${port + 1}...`);
      startServer(port + 1);
    } else {
      console.error(err);
    }
  });
};

startServer(PORT);
