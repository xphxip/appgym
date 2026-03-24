const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  sets: { type: Number, required: true },
  reps: { type: Number, required: true },
  weight: { type: Number, required: true },
  imageUrl: { type: String },
  videoUrl: { type: String },
  completed: { type: Boolean, default: false }
});

const workoutSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  dayOfWeek: { type: String, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], required: true },
  exercises: [exerciseSchema]
}, {
  timestamps: true
});

const Workout = mongoose.model('Workout', workoutSchema);
module.exports = Workout;
