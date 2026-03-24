const mongoose = require('mongoose');

const foodItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  calories: { type: Number, required: true },
  protein: { type: Number, required: true },
  carbs: { type: Number, required: true },
  fat: { type: Number, required: true },
});

const mealSchema = new mongoose.Schema({
  type: { type: String, enum: ['Breakfast', 'Lunch', 'Dinner', 'Snacks'], required: true },
  foods: [foodItemSchema],
  totalCalories: { type: Number, default: 0 },
  totalProtein: { type: Number, default: 0 },
  totalCarbs: { type: Number, default: 0 },
  totalFat: { type: Number, default: 0 }
});

const dietLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true }, 
  meals: [mealSchema],
  waterIntake: { type: Number, default: 0 }, 
  dailyTotalCalories: { type: Number, default: 0 },
  dailyTotalProtein: { type: Number, default: 0 },
  dailyTotalCarbs: { type: Number, default: 0 },
  dailyTotalFat: { type: Number, default: 0 },
}, {
  timestamps: true
});

const DietLog = mongoose.model('DietLog', dietLogSchema);
module.exports = DietLog;
