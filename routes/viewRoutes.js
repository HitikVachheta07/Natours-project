// viewRoutes.js — updated: auth guards removed from view routes
// HTML pages handle their own auth client-side via the REST API
const express = require('express');
const viewsController = require('../controllers/viewsController');

const router = express.Router();

router.use(viewsController.alerts);

// All pages served as static HTML — no server-side auth needed here
router.get('/',          viewsController.getOverview);
router.get('/tour/:slug', viewsController.getTour);
router.get('/login',     viewsController.getLoginForm);
router.get('/me',        viewsController.getAccount);
router.get('/my-tours',  viewsController.getMyTours);

router.post('/submit-user-data', viewsController.updateUserData);

module.exports = router;
