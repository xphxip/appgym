const express = require('express');
const router = express.Router();
const { getWorkoutByDay, toggleExercise, addExercise, updateExercise, deleteExercise } = require('../controllers/workoutController');
const { protect } = require('../middleware/authMiddleware');

router.route('/:day').get(protect, getWorkoutByDay);
router.route('/:day/exercise').post(protect, addExercise);
router.route('/:day/exercise/:id').put(protect, updateExercise).delete(protect, deleteExercise);
router.route('/exercise/toggle').put(protect, toggleExercise);

module.exports = router;
