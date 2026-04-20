// viewsController.js — serves static HTML files (no Pug required)
const path = require('path');

const HTML_DIR = path.join(__dirname, '..', 'public', 'html');

const sendPage = (res, filename) =>
  res.status(200).sendFile(path.join(HTML_DIR, filename));

// Pass-through: alert query param is read directly by JS in the HTML pages
exports.alerts = (req, res, next) => next();

exports.getOverview    = (req, res) => sendPage(res, 'index.html');
exports.getTour        = (req, res) => sendPage(res, 'tour.html');
exports.getLoginForm   = (req, res) => sendPage(res, 'login.html');
exports.getAccount     = (req, res) => sendPage(res, 'account.html');
exports.getMyTours     = (req, res) => sendPage(res, 'my-tours.html');
exports.updateUserData = (req, res) => res.redirect('/me');
