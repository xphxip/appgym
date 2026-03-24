const express = require('express');
const router = express.Router();
const { getTodayDiet, addFoodToMeal, deleteFoodFromMeal, updateWater } = require('../controllers/dietController');
const { protect } = require('../middleware/authMiddleware');

router.route('/today').get(protect, getTodayDiet);
router.route('/meal/food').post(protect, addFoodToMeal);
router.route('/meal/food/:mealId/:foodId').delete(protect, deleteFoodFromMeal);
router.route('/water').put(protect, updateWater);

module.exports = router;
