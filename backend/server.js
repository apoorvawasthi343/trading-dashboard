require('dotenv').config();
const http = require('http');
const express = require('express');
const stocksRouter = require('./src/routes/stocks.routes');
const watchlistRouter = require('./src/routes/watchlist.routes');
const portfolioRouter = require('./src/routes/portfolio.routes');
const authRouter = require('./src/routes/auth.routes');
const { requireAuth } = require('./src/middleware/auth');
const errorHandler = require('./src/middleware/errorHandler');
const { attachPriceSocket } = require('./src/realtime/priceSocket');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'trading-dashboard-backend' });
});

// Public routes: auth + read-only market data.
app.use('/api/auth', authRouter);
app.use('/api/stocks', stocksRouter);

// Protected routes: a user's own watchlist and portfolio require a valid JWT.
app.use('/api/watchlist', requireAuth, watchlistRouter);
app.use('/api/portfolio', requireAuth, portfolioRouter);

// Centralized error handler — must be registered after all routes.
app.use(errorHandler);

// Wrap Express in an http.Server so the WebSocket price feed can share the port.
const server = http.createServer(app);
attachPriceSocket(server); // real-time price updates on ws path '/ws'

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
