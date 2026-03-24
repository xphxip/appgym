const User = require('../models/User');
const Workout = require('../models/Workout');

// @desc    Get user profile
// @route   GET /api/user/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/user/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.age = req.body.age || user.age;
      user.gender = req.body.gender || user.gender;
      user.weight = req.body.weight || user.weight;
      user.height = req.body.height || user.height;
      user.activityLevel = req.body.activityLevel || user.activityLevel;
      user.goal = req.body.goal || user.goal;
      
      // Calculate BMR and Calories automatically
      if (user.age && user.weight && user.height && user.gender) {
        let bmr = 0;
        if (user.gender === 'male') {
          bmr = 88.362 + (13.397 * user.weight) + (4.799 * user.height) - (5.677 * user.age);
        } else {
          bmr = 447.593 + (9.247 * user.weight) + (3.098 * user.height) - (4.330 * user.age);
        }
        
        let multiplier = 1.2;
        if (user.activityLevel === 'light') multiplier = 1.375;
        if (user.activityLevel === 'moderate') multiplier = 1.55;
        if (user.activityLevel === 'active') multiplier = 1.725;
        
        let tdee = bmr * multiplier;
        
        if (user.goal === 'lose') tdee -= 500;
        if (user.goal === 'gain') tdee += 300;
        
        user.dailyCalories = Math.round(tdee);
        user.waterTarget = parseFloat((user.weight * 0.035).toFixed(1));
      }

      if (req.body.password) {
        user.passwordHash = req.body.password;
      }

      const updatedUser = await user.save();

      // --- GENERATE DEFAULT WORKOUTS IF NONE EXIST ---
      const existingWorkouts = await Workout.find({ userId: user._id });
      if (existingWorkouts.length === 0) {
          const imgDefault = 'https://placehold.co/400x200/141414/CCFF00?text=Exemplo+De+Execuçāo';
          const defaultPlan = [
            { dayOfWeek: 'Monday', exercises: [
              { name: 'Supino Reto', sets: 4, reps: 10, weight: 60, imageUrl: imgDefault },
              { name: 'Desenvolvimento Máquina', sets: 4, reps: 12, weight: 20, imageUrl: imgDefault },
              { name: 'Tríceps Polia', sets: 3, reps: 15, weight: 25, imageUrl: imgDefault }
            ]},
            { dayOfWeek: 'Tuesday', exercises: [
              { name: 'Puxada Frente', sets: 4, reps: 10, weight: 50, imageUrl: imgDefault },
              { name: 'Remada Curvada', sets: 4, reps: 10, weight: 40, imageUrl: imgDefault },
              { name: 'Rosca Direta', sets: 3, reps: 12, weight: 15, imageUrl: imgDefault }
            ]},
            { dayOfWeek: 'Wednesday', exercises: [
              { name: 'Agachamento Livre', sets: 4, reps: 10, weight: 80, imageUrl: imgDefault },
              { name: 'Leg Press', sets: 4, reps: 12, weight: 150, imageUrl: imgDefault },
              { name: 'Cadeira Extensora', sets: 3, reps: 15, weight: 40, imageUrl: imgDefault },
              { name: 'Panturrilha', sets: 4, reps: 20, weight: 60, imageUrl: imgDefault }
            ]},
            { dayOfWeek: 'Thursday', exercises: [
              { name: 'Supino Inclinado', sets: 4, reps: 10, weight: 50, imageUrl: imgDefault },
              { name: 'Elevação Lateral', sets: 4, reps: 12, weight: 10, imageUrl: imgDefault },
              { name: 'Tríceps Testa', sets: 3, reps: 12, weight: 20, imageUrl: imgDefault }
            ]},
            { dayOfWeek: 'Friday', exercises: [
              { name: 'Levantamento Terra', sets: 4, reps: 8, weight: 100, imageUrl: imgDefault },
              { name: 'Remada Baixa', sets: 4, reps: 12, weight: 45, imageUrl: imgDefault },
              { name: 'Rosca Martelo', sets: 3, reps: 15, weight: 12, imageUrl: imgDefault }
            ]},
            { dayOfWeek: 'Saturday', exercises: [
              { name: 'Cadeira Flexora', sets: 4, reps: 12, weight: 40, imageUrl: imgDefault },
              { name: 'Stiff', sets: 4, reps: 10, weight: 60, imageUrl: imgDefault },
              { name: 'Panturrilha Sentado', sets: 4, reps: 15, weight: 50, imageUrl: imgDefault }
            ]}
          ];

          for (const day of defaultPlan) {
            await Workout.create({
              userId: user._id,
              dayOfWeek: day.dayOfWeek,
              exercises: day.exercises
            });
          }
      }
      // ----------------------------------------------

      res.json(updatedUser);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getUserProfile,
  updateUserProfile
};
