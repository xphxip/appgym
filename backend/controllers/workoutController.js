const Workout = require('../models/Workout');

// @desc    Get workouts for a specific day
// @route   GET /api/workouts/:day
// @access  Private
const getWorkoutByDay = async (req, res) => {
  try {
    const rawDay = req.params.day;
    const day = rawDay.charAt(0).toUpperCase() + rawDay.slice(1).toLowerCase();
    
    let workout = await Workout.findOne({ userId: req.user._id, dayOfWeek: day });

    if (!workout) {
      workout = await Workout.create({
        userId: req.user._id,
        dayOfWeek: day,
        exercises: []
      });
    }

    res.json(workout);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Toggle exercise completion status
// @route   PUT /api/workouts/exercise/toggle
// @access  Private
const toggleExercise = async (req, res) => {
  try {
    const { workoutId, exerciseId, completed } = req.body;

    let workout = await Workout.findOne({ _id: workoutId, userId: req.user._id });

    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' });
    }

    const exercise = workout.exercises.id(exerciseId);
    if (exercise) {
      exercise.completed = completed;
      await workout.save();
      res.json(workout);
    } else {
      res.status(404).json({ message: 'Exercise not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add exercise
// @route   POST /api/workouts/:day/exercise
// @access  Private
const addExercise = async (req, res) => {
  try {
    const rawDay = req.params.day;
    const day = rawDay.charAt(0).toUpperCase() + rawDay.slice(1).toLowerCase();
    
    let workout = await Workout.findOne({ userId: req.user._id, dayOfWeek: day });

    if (!workout) {
      workout = new Workout({ userId: req.user._id, dayOfWeek: day, exercises: [] });
    }
    
    workout.exercises.push({
      name: req.body.name,
      sets: req.body.sets,
      reps: req.body.reps,
      weight: req.body.weight,
      imageUrl: req.body.imageUrl || '',
      videoUrl: req.body.videoUrl || ''
    });

    await workout.save();
    res.json(workout);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update exercise
// @route   PUT /api/workouts/:day/exercise/:id
// @access  Private
const updateExercise = async (req, res) => {
  try {
    const rawDay = req.params.day;
    const day = rawDay.charAt(0).toUpperCase() + rawDay.slice(1).toLowerCase();
    
    let workout = await Workout.findOne({ userId: req.user._id, dayOfWeek: day });
    if (!workout) return res.status(404).json({ message: 'Workout not found' });

    const exercise = workout.exercises.id(req.params.id);
    if (!exercise) return res.status(404).json({ message: 'Exercise not found' });

    if(req.body.name) exercise.name = req.body.name;
    if(req.body.sets !== undefined) exercise.sets = req.body.sets;
    if(req.body.reps !== undefined) exercise.reps = req.body.reps;
    if(req.body.weight !== undefined) exercise.weight = req.body.weight;

    await workout.save();
    res.json(workout);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete exercise
// @route   DELETE /api/workouts/:day/exercise/:id
// @access  Private
const deleteExercise = async (req, res) => {
  try {
    const rawDay = req.params.day;
    const day = rawDay.charAt(0).toUpperCase() + rawDay.slice(1).toLowerCase();
    
    let workout = await Workout.findOne({ userId: req.user._id, dayOfWeek: day });
    if (!workout) return res.status(404).json({ message: 'Workout not found' });

    workout.exercises.pull({ _id: req.params.id });
    await workout.save();
    res.json(workout);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getWorkoutByDay,
  toggleExercise,
  addExercise,
  updateExercise,
  deleteExercise
};
