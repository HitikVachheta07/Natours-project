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

app.enable('trust proxy');

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Stripe webhook — must be before body parser
app.post(
  '/webhook-checkout',
  express.raw({ type: 'application/json' }),
  bookingController.webhookCheckout
);

// Security headers — CSP fixed for HTTP on AWS
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc:  ["'self'", 'https:', 'http:', 'data:', 'ws:', 'wss:'],
        baseUri:     ["'self'"],
        fontSrc:     ["'self'", 'https:', 'http:', 'data:'],
        scriptSrc:   [
          "'self'",
          "'unsafe-inline'",
          'https://*.stripe.com',
          'https://api.mapbox.com',
          'https://js.stripe.com',
          'https://cdnjs.cloudflare.com'
        ],
        frameSrc:    ["'self'", 'https://*.stripe.com'],
        objectSrc:   ["'none'"],
        styleSrc:    ["'self'", 'https:', 'http:', "'unsafe-inline'"],
        workerSrc:   ["'self'", 'data:', 'blob:'],
        childSrc:    ["'self'", 'blob:'],
        imgSrc:      ["'self'", 'data:', 'blob:', 'https:', 'http:'],
        // KEY FIX: include http: so fetch('/api/...') works on plain HTTP (AWS port 7000)
        connectSrc:  [
          "'self'",
          'http:',
          'https:',
          'blob:',
          'ws:',
          'wss:',
          'https://*.mapbox.com',
          'https://*.stripe.com'
        ],
        // KEY FIX: remove upgradeInsecureRequests — it was forcing HTTP→HTTPS
        // which broke all API fetch() calls on plain HTTP
      }
    },
    crossOriginEmbedderPolicy: false
  })
);

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

const limiter = rateLimit({
  max: 100,
  windowMs: 60 * 60 * 1000,
  message: 'Too many requests from this IP, please try again in an hour!'
});
app.use('/api/', limiter);

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());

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

// Routes
app.use('/', viewRouter);
app.use('/api/v1/tours',    tourRouter);
app.use('/api/v1/users',    userRouter);
app.use('/api/v1/reviews',  reviewRouter);
app.use('/api/v1/bookings', bookingRouter);

// 404
app.all('*', (req, res, next) => {
  if (req.originalUrl.startsWith('/api')) {
    return next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
  }
  res.status(404).sendFile(path.join(__dirname, 'public', 'html', 'error.html'));
});

app.use(globalErrorHandler);

module.exports = app;
