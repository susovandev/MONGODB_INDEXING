const express = require('express');
const demoController = require('../controllers/demo.controller');
const validateRequest = require('../middleware/validation.middleware');
const { createDemoValidationSchema } = require('../validations/demo.validation');

const router = express.Router();

// POST -  http://localhost:5555/api/demo
router.post('/', validateRequest(createDemoValidationSchema), demoController.createDemo);

// GET -  http://localhost:5555/api/demo?firstName=saurabh&lastName=singh&status=active
router.get('/', demoController.listDemo);

// GET -  http://localhost:5555/api/demo/search?text=frontend&tags=nodejs,mongodb&lng=77.2&lat=28.6&distance=5000
router.get('/search', demoController.searchDemo);

module.exports = router;
