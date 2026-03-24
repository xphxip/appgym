require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const seedDatabase = async () => {
  try {
    console.log("Tentando conectar ao MongoDB...");
    // console.log("URI:", process.env.MONGO_URI);
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Conectado ao MongoDB com sucesso!");

    // Check if test user exists
    const userExists = await User.findOne({ email: 'test@kinetic.com' });
    if (!userExists) {
      console.log("⏳ Criando usuário de teste para inicializar o banco de dados...");
      await User.create({
        name: 'Test Setup',
        email: 'test@kinetic.com',
        passwordHash: '123456', // Pre-save hook will hash it
        age: 25,
        gender: 'Male',
        weight: 80,
        height: 180,
        activityLevel: 'Active',
        goal: 'Maintain',
        dailyCalories: 2500,
        waterTarget: 2.8,
        loginHistory: []
      });
      console.log("✅ Usuário de teste salvo! A collection 'users' e o banco 'kinetic' devem aparecer agora no seu MongoDB.");
    } else {
      console.log("ℹ️ Usuário de teste já existe. O banco 'kinetic' já está visível.");
    }

    console.log("Encerrando script.");
    process.exit(0);
  } catch (error) {
    console.error("❌ ERRO de Conexão:", error.message);
    if (error.message.includes('ECONNREFUSED') || error.message.includes('querySrv')) {
        console.error("\n*** POSSÍVEL CAUSA ***\nO MongoDB Atlas está bloqueando a conexão ou o seu provedor/DNS bloqueia a consulta SRV.");
        console.error("1. Vá até o painel do MongoDB Atlas.");
        console.error("2. Acesse 'Network Access' (Acesso de Rede) no menu esquerdo.");
        console.error("3. Certifique-se de que o IP '0.0.0.0/0' (Allow Access from Anywhere) está adicionado.");
    }
    process.exit(1);
  }
};

seedDatabase();
