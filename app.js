const path = require('path');
const express = require('express');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');
const cookieParser = require('cookie-parser');
const compression = require('compression');
const cors = require('cors');

const AppError = require('./utils/appError');
const globalErrorHandler = require('./controllers/errorController');
const tourRouter = require('./routes/tourRoutes');
const userRouter = require('./routes/userRoutes');
const reviewRouter = require('./routes/reviewRoutes');
const bookingRouter = require('./routes/bookingRoutes');
const bookingController = require('./controllers/bookingController');
const viewRouter = require('./routes/viewRoutes');

const app = express();

// Trust proxy — required for AWS ALB / ELB / Nginx (fixes secure cookies + IP detection)
app.enable('trust proxy');

// ── NO PUG: HTML pages are served as static files from public/html/ ──
// (app.set('view engine', ...) intentionally removed)

// ── STATIC FILES ─────────────────────────────────────────────────────
// Serves everything in /public: CSS, JS, images, AND the /html/ pages
app.use(express.static(path.join(__dirname, 'public')));

// ── STRIPE WEBHOOK (must be before body-parser) ───────────────────────
app.post(
  '/webhook-checkout',
  express.raw({ type: 'application/json' }),
  bookingController.webhookCheckout
);

// ── SECURITY HEADERS ──────────────────────────────────────────────────
// CSP updated: removed hardcoded 127.0.0.1 (breaks on AWS)
// Uses 'self' + wss: so it works on any host
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc:  ["'self'", 'https:', 'http:', 'data:', 'ws:'],
        baseUri:     ["'self'"],
        fontSrc:     ["'self'", 'https:', 'data:'],
        scriptSrc:   [
          "'self'",
          'https://*.stripe.com',
          'https://api.mapbox.com',
          'https://cdnjs.cloudflare.com',
          "'unsafe-inline'"
        ],
        frameSrc:    ["'self'", 'https://*.stripe.com'],
        objectSrc:   ["'none'"],
        styleSrc:    ["'self'", 'https:', "'unsafe-inline'"],
        workerSrc:   ["'self'", 'data:', 'blob:'],
        childSrc:    ["'self'", 'blob:'],
        imgSrc:      ["'self'", 'data:', 'blob:', 'https:'],
        connectSrc:  ["'self'", 'blob:', 'wss:', 'https://*.mapbox.com', 'https://*.stripe.com'],
        upgradeInsecureRequests: true
      }
    },
    crossOriginEmbedderPolicy: false
  })
);

// ── LOGGING ───────────────────────────────────────────────────────────
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ── RATE LIMITING ─────────────────────────────────────────────────────
const limiter = rateLimit({
  max: 100,
  windowMs: 60 * 60 * 1000,
  message: 'Too many requests from this IP, please try again in an hour!'
});
app.use('/api/', limiter);

// ── BODY PARSERS ──────────────────────────────────────────────────────
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());

// ── SANITISATION ──────────────────────────────────────────────────────
app.use(mongoSanitize());
app.use(xss());
app.use(
  hpp({
    whitelist: ['duration','ratingsQuantity','ratingsAverage','maxGroupSize','difficulty','price']
  })
);

app.use(compression());

app.use((req, res, next) => {
  req.requestTime = new Date().toISOString();
  next();
});

// ── ROUTES ────────────────────────────────────────────────────────────
app.use('/', viewRouter);
app.use('/api/v1/tours',    tourRouter);
app.use('/api/v1/users',    userRouter);
app.use('/api/v1/reviews',  reviewRouter);
app.use('/api/v1/bookings', bookingRouter);

// ── 404 ───────────────────────────────────────────────────────────────
app.all('*', (req, res, next) => {
  // Return JSON for API calls, HTML error page for browser routes
  if (req.originalUrl.startsWith('/api')) {
    return next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
  }
  res.status(404).sendFile(path.join(__dirname, 'public', 'html', 'error.html'));
});

app.use(globalErrorHandler);

module.exports = app;
