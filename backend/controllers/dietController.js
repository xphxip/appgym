const DietLog = require('../models/DietLog');

// @desc    Get today's diet log
// @route   GET /api/diet/today
// @access  Private
const getTodayDiet = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let dietLog = await DietLog.findOne({
      userId: req.user._id,
      date: {
        $gte: today,
        $lte: new Date(today.getTime() + 24 * 60 * 60 * 1000 - 1)
      }
    });

    if (!dietLog) {
      dietLog = await DietLog.create({
        userId: req.user._id,
        date: today,
        meals: [
          { type: 'Breakfast', foods: [] },
          { type: 'Lunch', foods: [] },
          { type: 'Dinner', foods: [] },
          { type: 'Snacks', foods: [] }
        ],
        waterIntake: 0
      });
    }

    res.json(dietLog);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add food to meal
// @route   POST /api/diet/meal/food
// @access  Private
const addFoodToMeal = async (req, res) => {
  try {
    const { mealId, food } = req.body; 
    
    let dietLog = await DietLog.findOne({ 'meals._id': mealId, userId: req.user._id });

    if (!dietLog) {
      return res.status(404).json({ message: 'Meal not found' });
    }

    const meal = dietLog.meals.id(mealId);
    meal.foods.push(food);
    
    meal.totalCalories += Number(food.calories);
    meal.totalProtein += Number(food.protein);
    meal.totalCarbs += Number(food.carbs);
    meal.totalFat += Number(food.fat);

    dietLog.dailyTotalCalories += Number(food.calories);
    dietLog.dailyTotalProtein += Number(food.protein);
    dietLog.dailyTotalCarbs += Number(food.carbs);
    dietLog.dailyTotalFat += Number(food.fat);

    await dietLog.save();
    res.json(dietLog);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete food from meal
// @route   DELETE /api/diet/meal/food/:mealId/:foodId
// @access  Private
const deleteFoodFromMeal = async (req, res) => {
  try {
    const { mealId, foodId } = req.params;

    let dietLog = await DietLog.findOne({ 'meals._id': mealId, userId: req.user._id });

    if (!dietLog) {
      return res.status(404).json({ message: 'Meal not found' });
    }

    const meal = dietLog.meals.id(mealId);
    const food = meal.foods.id(foodId);

    if (!food) {
      return res.status(404).json({ message: 'Food not found' });
    }

    meal.totalCalories -= food.calories;
    meal.totalProtein -= food.protein;
    meal.totalCarbs -= food.carbs;
    meal.totalFat -= food.fat;

    dietLog.dailyTotalCalories -= food.calories;
    dietLog.dailyTotalProtein -= food.protein;
    dietLog.dailyTotalCarbs -= food.carbs;
    dietLog.dailyTotalFat -= food.fat;

    meal.foods.pull(foodId);

    await dietLog.save();
    res.json(dietLog);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update daily water intake
// @route   PUT /api/diet/water
// @access  Private
const updateWater = async (req, res) => {
  try {
    const { dietLogId, waterIntake } = req.body;
    
    let dietLog = await DietLog.findOne({ _id: dietLogId, userId: req.user._id });

    if (!dietLog) {
       return res.status(404).json({ message: 'Diet log not found' });
    }

    dietLog.waterIntake = waterIntake;
    await dietLog.save();

    res.json(dietLog);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getTodayDiet,
  addFoodToMeal,
  deleteFoodFromMeal,
  updateWater
};
