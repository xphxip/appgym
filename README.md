# KINETIC - Combustível de Alta Performance ⚡

Bem-vindo ao repositório do **KINETIC**, um aplicativo Full-Stack de fitness e nutrição com foco em alta performance, UI/UX premium e design de ponta.

## 🚀 Sobre o Projeto
**KINETIC** foi projetado para elevar a experiência do usuário durante seus treinos e controle de macros. O aplicativo foi originalmente iterado com Flutter e agora escalado para uma **Web Single Page Application (SPA)** super-rápida construída com **HTML, Vanilla CSS e GSAP (GreenSock)** no frontend, e sustentada por uma infraestrutura **Node.js, Express e MongoDB** no backend.

O foco central deste app é entregar 100% de fidelidade visual a designs UI/UX modernos.

## 🌟 Principais Funcionalidades

### Frontend (Web SPA Pura)
*   **Design Premium & Responsivo:** Layout adaptável com `mobile-stack`, focado na visualização mobile perfeita sem overflow.
*   **Modo Claro/Escuro Funcional:** Troca fluida através de manipulação avançada de variáveis CSS salva no `localStorage`.
*   **UX por GSAP:** Micro-interações nativas como tooltips iterativos (Toasts), animações de on-boarding em etapas e transições de tela suaves.
*   **Pop-Ups de Treinamento e Coach:** Dicas sutis em painéis de "Glassmorphism" auxiliando o aprendizado no uso das métricas do Dashboard e Treinos.
*   **CRUD Integral de Exercícios:** Cards multimídia de treinos com edição modal, exclusão e controles fluidos sem a dependência pesada de frameworks complexos.

### Backend (Node.js & MongoDB)
*   **Autenticação JWT:** Login blindado via tokens e senhas hasheadas por `bcrypt.js`.
*   **Modelagem MongoDB:** Coleções independentes e persistentes para Usuários, Treinos e Logs de Dieta através de *Mongoose*.
*   **RESTful APIs:** Integração segura entre o Frontend Client (`fetch`) e o servidor `/api/...`.
*   **Rotas Dinâmicas de Nutrição:** Atualização inteligente do saldo calórico baseada no alvo hídrico e macronutrientes.

## 🏗️ Como Rodar o Projeto

### Arquitetura de Pastas
O monorepo está dividido em dois núcleos:
1.  **/backend** - Toda a lógica SPA, estáticos (`public/`) e servidor Express.
2.  **/kinetic_app** - O esqueleto nativo (Flutter / Dart) da aplicação Mobile para builds de iOS/Android.

### Passos para Inicializar (Web SPA)
1. **Clone este repositório**
   ```bash
   git clone https://github.com/xphxip/appgym.git
   cd appgym/backend
   ```
2. **Instale as dependências do servidor**
   ```bash
   npm install
   ```
3. **Configure as Variáveis de Ambiente**
   Crie um arquivo `.env` na raiz da pasta `/backend` com:
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://<seu-login>:<sua-senha>@cluster...
   JWT_SECRET=super_segredo_kinetic
   ```
4. **Suba o Motor de Alta Performance**
   ```bash
   npm run dev
   ```
   > 🌐 Acesse `http://localhost:5000` em seu navegador web (mude para visão inspecionada de emulador Mobile para a melhor experiência).

## 📄 Licenças e Uso
KINETIC V1.0 - O uso do layout, UX e arquitetura original é resguardado pelos Direitos da equipe de Desenvolvimento Full-Stack. Somente é autorizado o fork para uso pessoal e testes avaliativos de performance. Consultas médicas ou recomendações clínicas reais não devem ser tomadas com base no uso simulado deste app.
