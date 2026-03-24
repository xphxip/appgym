document.addEventListener('DOMContentLoaded', () => {
    // --- GSAP Initial Animations ---
    gsap.from(".brand-subtitle", { opacity: 0, y: 20, duration: 1, delay: 0.2 });
    gsap.from(".input-group", { opacity: 0, x: -20, duration: 0.8, stagger: 0.2, delay: 0.4 });
    gsap.from(".primary-btn", { opacity: 0, y: 20, duration: 0.8, delay: 0.8 });
    
    // --- GLOBAL TOAST SYSTEM ---
    window.showToast = (message, duration = 4000) => {
        const container = document.getElementById('toast-container');
        if(!container) return;
        const toast = document.createElement('div');
        toast.style.background = 'rgba(20, 20, 20, 0.9)'; // Dark glass
        toast.style.color = 'var(--text-white)';
        toast.style.padding = '12px 16px';
        toast.style.borderRadius = '12px';
        toast.style.fontFamily = "var(--font-body)";
        toast.style.fontSize = '0.75rem';
        toast.style.fontWeight = 'normal';
        toast.style.boxShadow = '0 4px 15px rgba(0,0,0,0.5)';
        toast.style.backdropFilter = 'blur(10px)';
        toast.style.border = '1px solid rgba(255,255,255,0.05)';
        toast.innerHTML = `Dica: ${message.replace('Dica: ', '')}`;
        
        container.appendChild(toast);
        gsap.fromTo(toast, { opacity: 0, y: -20, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: "back.out(1.7)" });
        
        setTimeout(() => {
            gsap.to(toast, { opacity: 0, y: -20, scale: 0.9, duration: 0.3, onComplete: () => toast.remove() });
        }, duration);
    };
    
    const elements = {
        authForm: document.getElementById('auth-form'),
        toggleAuthLnk: document.getElementById('auth-toggle-link'),
        authToggleText: document.getElementById('auth-toggle-text'),
        nameGroup: document.getElementById('name-group'),
        btnSubmit: document.getElementById('submit-auth-btn'),
        authError: document.getElementById('auth-error'),
        screenAuth: document.getElementById('auth-screen'),
        screenDash: document.getElementById('dashboard-screen'),
        screenOnboarding: document.getElementById('onboarding-screen'),
        screenWorkouts: document.getElementById('workouts-screen'),
        screenProfile: document.getElementById('profile-screen'),
        mainNav: document.getElementById('main-nav')
    };
    
    let isLoginMode = true;
    let currentUser = null;

    // View toggler
    elements.toggleAuthLnk.addEventListener('click', (e) => {
        e.preventDefault();
        isLoginMode = !isLoginMode;
        if(isLoginMode) {
            elements.nameGroup.classList.add('hidden');
            document.getElementById('password-hint').classList.add('hidden');
            elements.authToggleText.innerText = "Não tem uma conta?";
            elements.toggleAuthLnk.innerText = "Cadastre-se";
            elements.btnSubmit.innerText = "ENTRAR";
        } else {
            elements.nameGroup.classList.remove('hidden');
            document.getElementById('password-hint').classList.remove('hidden');
            window.showToast("Dica: Use uma senha forte misturando letras e números!");
            elements.authToggleText.innerText = "Já tem uma conta?";
            elements.toggleAuthLnk.innerText = "Entrar";
            elements.btnSubmit.innerText = "CADASTRAR";
        }
        gsap.from(elements.authForm, { opacity: 0, duration: 0.3 });
    });

    const togglePwd = document.getElementById('toggle-password');
    const pwdInput = document.getElementById('password-input');
    togglePwd.addEventListener('click', () => {
        pwdInput.type = pwdInput.type === 'password' ? 'text' : 'password';
    });

    // Handle initial cache / session check
    const token = localStorage.getItem('kinetic_token');
    if (token) {
        checkUserStatus();
    }

    elements.authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        elements.authError.innerText = "";
        elements.btnSubmit.disabled = true;

        const email = document.getElementById('email-input').value;
        const password = pwdInput.value;
        const name = document.getElementById('name-input').value;

        if (!isLoginMode) {
            const regex = /^(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
            if (!regex.test(password)) {
                elements.authError.innerText = "Senha fraca: use 8+ caracteres, 1 maiúscula, 1 número e 1 símbolo.";
                elements.btnSubmit.disabled = false;
                return;
            }
        }

        const endpoint = isLoginMode ? '/api/auth/login' : '/api/auth/register';
        const payload = isLoginMode ? { email, password } : { name, email, password };

        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (res.ok) {
                localStorage.setItem('kinetic_token', data.token);
                checkUserStatus();
            } else {
                elements.authError.innerText = data.message || "Erro de autenticação";
            }
        } catch (err) {
            elements.authError.innerText = "Erro no servidor. Tente novamente.";
        }
        elements.btnSubmit.disabled = false;
    });

    async function checkUserStatus() {
        const t = localStorage.getItem('kinetic_token');
        if(!t) return;
        
        try {
            const res = await fetch('/api/user/profile', {
                headers: { 'Authorization': `Bearer ${t}` }
            });
            if(res.ok) {
                const data = await res.json();
                currentUser = data;
                
                // If weight/age is missing, run onboarding calibration
                if(!data.weight || !data.age) {
                    showOnboarding();
                } else {
                    showMainApp();
                }
            } else {
                localStorage.removeItem('kinetic_token');
                window.location.reload();
            }
        } catch(e) {
            console.error(e);
        }
    }

    // --- ONBOARDING LOGIC ---
    let currentStep = 1;
    const obNextBtn = document.getElementById('ob-next-btn');
    const obPrevBtn = document.getElementById('ob-prev-btn');
    const obFinishBtn = document.getElementById('ob-finish-btn');
    const obProgress = document.getElementById('onboarding-progress');

    document.getElementById('ob-logout-btn').addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('kinetic_token');
        window.location.reload();
    });

    obNextBtn.addEventListener('click', () => {
        if(currentStep < 3) {
            document.getElementById(`onboarding-step-${currentStep}`).classList.add('hidden');
            currentStep++;
            document.getElementById(`onboarding-step-${currentStep}`).classList.remove('hidden');
            document.getElementById(`onboarding-step-${currentStep}`).classList.add('active');
            updateObUI();
        }
    });

    obPrevBtn.addEventListener('click', () => {
        if(currentStep > 1) {
            document.getElementById(`onboarding-step-${currentStep}`).classList.add('hidden');
            currentStep--;
            document.getElementById(`onboarding-step-${currentStep}`).classList.remove('hidden');
            document.getElementById(`onboarding-step-${currentStep}`).classList.add('active');
            updateObUI();
        }
    });

    function updateObUI() {
        obProgress.style.width = (currentStep * 33.3) + "%";
        obPrevBtn.style.display = currentStep === 1 ? 'none' : 'block';
        if(currentStep === 3) {
            obNextBtn.classList.add('hidden');
            obFinishBtn.classList.remove('hidden');
        } else {
            obNextBtn.classList.remove('hidden');
            obFinishBtn.classList.add('hidden');
        }
        gsap.from(`#onboarding-step-${currentStep} .input-group`, { opacity: 0, x: 20, duration: 0.5, stagger: 0.1 });
    }

    obFinishBtn.addEventListener('click', async () => {
        obFinishBtn.disabled = true;
        obFinishBtn.innerText = "SALVANDO...";
        
        const payload = {
            age: Number(document.getElementById('ob-age').value),
            gender: document.getElementById('ob-gender').value,
            weight: Number(document.getElementById('ob-weight').value),
            height: Number(document.getElementById('ob-height').value),
            activityLevel: document.getElementById('ob-activity').value,
            goal: document.getElementById('ob-goal').value
        };

        const t = localStorage.getItem('kinetic_token');
        try {
            const res = await fetch('/api/user/profile', {
                method: 'PUT',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${t}` 
                },
                body: JSON.stringify(payload)
            });
            if(res.ok) {
                currentUser = await res.json();
                showMainApp();
            } else {
                const errData = await res.json();
                alert(`Erro do Servidor: ${errData.message}`);
            }
        } catch(e) {
            console.error(e);
            alert('Falha na comunicação. O servidor caiu ou demorou a responder.');
        }
        obFinishBtn.disabled = false;
        obFinishBtn.innerText = "COMEÇAR";
    });

    function showDashboard() {
        if(!currentUser) return;
        document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
        elements.screenDash.classList.remove('hidden');
        elements.mainNav.classList.remove('hidden');
        gsap.from(elements.screenDash, { opacity: 0, duration: 0.5 });
        loadDashboard();
        loadWorkouts('Monday', 'Segunda'); // Fetch mock
    }

    let todayDietLogId = null;
    let currentWater = 0;

    async function loadDashboard() {
        if(!currentUser) return;
        document.getElementById('dash-target').innerText = currentUser.dailyCalories || 0;
        document.getElementById('dash-water-target').innerText = currentUser.waterTarget || 0;
        
        try {
            const t = localStorage.getItem('kinetic_token');
            const res = await fetch('/api/diet/today', { headers: { 'Authorization': `Bearer ${t}` } });
            if(res.ok) {
                const diet = await res.json();
                todayDietLogId = diet._id;
                currentWater = diet.waterIntake;
                
                const tWeight = currentUser.weight || 70;
                const dailyProTarget = Math.round(tWeight * 2); // default 2g/kg
                const dailyFatTarget = Math.round(tWeight * 1); // default 1g/kg
                const dailyCarTarget = Math.round(((currentUser.dailyCalories||2000) - (dailyProTarget*4)-(dailyFatTarget*9)) / 4) || 200;

                const pctPro = Math.min(100, (diet.dailyTotalProtein / dailyProTarget) * 100) || 0;
                const pctCar = Math.min(100, (diet.dailyTotalCarbs / dailyCarTarget) * 100) || 0;
                const pctFat = Math.min(100, (diet.dailyTotalFat / dailyFatTarget) * 100) || 0;

                document.getElementById('dash-calories').innerHTML = `${diet.dailyTotalCalories}`;
                document.getElementById('dash-target').innerText = `${currentUser.dailyCalories || 0}`;
                document.getElementById('dash-pro').innerText = `${diet.dailyTotalProtein}g`;
                document.getElementById('dash-car').innerText = `${diet.dailyTotalCarbs}g`;
                document.getElementById('dash-fat').innerText = `${diet.dailyTotalFat}g`;
                
                document.getElementById('bar-pro').style.width = `${pctPro}%`;
                document.getElementById('bar-car').style.width = `${pctCar}%`;
                document.getElementById('bar-fat').style.width = `${pctFat}%`;

                document.getElementById('dash-water').innerText = diet.waterIntake.toFixed(1);
                
                const waterTarget = currentUser.waterTarget || 1;
                const waterPct = Math.min(100, (diet.waterIntake / waterTarget) * 100);
                document.getElementById('hydration-fill').style.height = `${waterPct}%`;

                const mealsHtml = diet.meals.map(meal => `
                    <div class="glass meal-card" style="margin-bottom: 12px; padding: 16px; cursor: pointer;" onclick="openAddFood('${meal._id}', '${meal.type}')">
                        <div style="display: flex; justify-content: space-between; align-items: start;">
                            <div style="display: flex; gap: 16px; align-items: center;">
                                <div style="min-width: 50px; height: 50px; border-radius: 50%; background: var(--card-dark); display: flex; align-items: center; justify-content: center; font-size: 1.5rem;">
                                    ${meal.type === 'Breakfast' ? '🍳' : meal.type === 'Lunch' ? '🥗' : meal.type === 'Dinner' ? '🥩' : '🍎'}
                                </div>
                                <div>
                                    <h4 style="color: white; margin-bottom: 4px; font-size: 1.1rem;">${meal.type}</h4>
                                    <span style="color: var(--text-grey); font-size: 0.8rem;">${meal.totalCalories} kcal • ${meal.foods.length} items</span>
                                    ${meal.foods.length > 0 ? `<div style="margin-top: 6px; display: flex; flex-direction: column; gap: 4px;">` + meal.foods.map(f => `
                                        <div style="font-size: 0.8rem; color: var(--text-grey);">• ${f.name} <span style="color:var(--error-red); margin-left:8px;" onclick="event.stopPropagation(); deleteFood('${meal._id}','${f._id}')">(Remover)</span></div>
                                    `).join('') + `</div>` : ''}
                                </div>
                            </div>
                            <div style="color: var(--neon-yellow); font-size: 1.2rem;">+</div>
                        </div>
                    </div>
                `).join('');
                
                document.getElementById('meals-container').innerHTML = mealsHtml;
            }
        } catch(e) { console.error('Error load diet', e); }
    }

    window.addWater = async (amount) => {
        if(!todayDietLogId) return;
        const newWater = currentWater + amount;
        try {
            const t = localStorage.getItem('kinetic_token');
            const res = await fetch('/api/diet/water', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${t}` },
                body: JSON.stringify({ dietLogId: todayDietLogId, waterIntake: newWater })
            });
            if(res.ok) loadDashboard();
        } catch(e) {}
    }

    window.openAddFood = (mealId, mealType) => {
        document.getElementById('food-meal-id').value = mealId;
        document.getElementById('meal-type-title').innerText = `NOVO ALIMENTO (${mealType})`;
        document.getElementById('add-food-modal').classList.remove('hidden');
        document.getElementById('add-food-modal').classList.add('active');
    }

    document.getElementById('close-food-btn').addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('add-food-modal').classList.add('hidden');
        document.getElementById('add-food-modal').classList.remove('active');
    });

    document.getElementById('add-food-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            mealId: document.getElementById('food-meal-id').value,
            food: {
                name: document.getElementById('food-name').value,
                calories: Number(document.getElementById('food-cal').value),
                protein: Number(document.getElementById('food-pro').value),
                carbs: Number(document.getElementById('food-car').value),
                fat: Number(document.getElementById('food-fat').value)
            }
        };
        try {
            const t = localStorage.getItem('kinetic_token');
            const res = await fetch('/api/diet/meal/food', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${t}` },
                body: JSON.stringify(payload)
            });
            if(res.ok) {
                document.getElementById('add-food-form').reset();
                document.getElementById('add-food-modal').classList.add('hidden');
                document.getElementById('add-food-modal').classList.remove('active');
                loadDashboard();
            }
        } catch(ex) {}
    });

    window.deleteFood = async (mealId, foodId) => {
        try {
            const t = localStorage.getItem('kinetic_token');
            const res = await fetch(`/api/diet/meal/food/${mealId}/${foodId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${t}` }
            });
            if(res.ok) loadDashboard();
        } catch(ex) {}
    }
    function showOnboarding() {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active', 'hidden'));
        document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
        elements.screenOnboarding.classList.remove('hidden');
        elements.screenOnboarding.classList.add('active');
        gsap.from(elements.screenOnboarding, { opacity: 0, duration: 1 });
    }

    function showMainApp() {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active', 'hidden'));
        document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
        
        elements.screenDash.classList.remove('hidden');
        elements.screenDash.classList.add('active');
        elements.mainNav.classList.remove('hidden');
        
        gsap.from(".dashboard-content .glass", { opacity: 0, y: 30, duration: 0.8, stagger: 0.2 });
        loadDashboard();
        populateProfile();
        loadWorkouts('Monday'); // Start with monday API call
    }

    // --- NAVIGATION LOGIC ---
    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetId = e.currentTarget.getAttribute('data-target');
            if(document.getElementById(targetId).classList.contains('active')) return;
            
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            e.currentTarget.classList.add('active');
            
            // Hide all
            ['dashboard-screen', 'workouts-screen', 'profile-screen'].forEach(id => {
                document.getElementById(id).classList.add('hidden');
                document.getElementById(id).classList.remove('active');
            });
            
            // Show target
            document.getElementById(targetId).classList.remove('hidden');
            document.getElementById(targetId).classList.add('active');
            gsap.from(`#${targetId}`, { opacity: 0, duration: 0.4 });

            // Educational Tooltips per section
            if(targetId === 'dashboard-screen') {
                setTimeout(() => window.showToast("Dica: Clique no painel verde de log para adicionar novos alimentos!", 4000), 500);
            } else if(targetId === 'workouts-screen') {
                setTimeout(() => window.showToast("Dica: Use o botão + abaixo das imagens para montar sua ficha!", 4500), 500);
            }
        });
    });

    // --- POPULATE DATA ---

    function populateProfile() {
        if(!currentUser) return;
        
        const goalsMap = { 'lose': 'Perder Peso', 'maintain': 'Manter', 'gain': 'Ganhar Massa' };

        document.getElementById('prof-name').innerText = currentUser.name;
        document.getElementById('prof-email').innerText = currentUser.email;
        document.getElementById('prof-weight').innerText = `${currentUser.weight || '-'} kg`;
        document.getElementById('prof-height').innerText = `${currentUser.height || '-'} cm`;
        document.getElementById('prof-goal').innerText = goalsMap[currentUser.goal] || '-';
        
        const cal = currentUser.dailyCalories || 2000;
        document.getElementById('protein-amount').innerText = Math.round((cal * 0.3)/4) + "g";
        document.getElementById('carbs-amount').innerText = Math.round((cal * 0.4)/4) + "g";
        document.getElementById('fat-amount').innerText = Math.round((cal * 0.3)/9) + "g";
        document.getElementById('water-target').innerText = `Meta: ${currentUser.waterTarget || 2.5}L`;
        
        document.getElementById('profile-btn').innerText = currentUser.name.charAt(0).toUpperCase();
        document.getElementById('workout-avatar').innerText = currentUser.name.charAt(0).toUpperCase();
        document.getElementById('big-avatar').innerText = currentUser.name.charAt(0).toUpperCase();
    
    }

    // --- WORKOUTS LOGIC ---
    const daysContainer = document.getElementById('days-container');
    const workoutList = document.getElementById('workout-list');
    const dayTitle = document.getElementById('current-day-title');
    
    // Map internal English days for API to Portuguese UI labels
    const daysMap = [
        { en: 'Monday', pt: 'Segunda', short: 'SEGUNDA' },
        { en: 'Tuesday', pt: 'Terça', short: 'TERÇA' },
        { en: 'Wednesday', pt: 'Quarta', short: 'QUARTA' },
        { en: 'Thursday', pt: 'Quinta', short: 'QUINTA' },
        { en: 'Friday', pt: 'Sexta', short: 'SEXTA' },
        { en: 'Saturday', pt: 'Sábado', short: 'SÁBADO' },
        { en: 'Sunday', pt: 'Domingo', short: 'DOMINGO' }
    ];
    
    // Create chips
    daysContainer.innerHTML = daysMap.map((d, i) => `<button class="day-chip ${i===0?'active':''}" data-en="${d.en}" data-pt="${d.pt}">${d.short}</button>`).join('');
    
    let activeDayEn = 'Monday';
    let activeDayPt = 'Segunda';

    document.querySelectorAll('.day-chip').forEach(chip => {
        chip.addEventListener('click', (e) => {
            document.querySelectorAll('.day-chip').forEach(c => c.classList.remove('active'));
            activeDayEn = e.currentTarget.getAttribute('data-en');
            activeDayPt = e.currentTarget.getAttribute('data-pt');
            e.currentTarget.classList.add('active');
            loadWorkouts(activeDayEn, activeDayPt);
        });
    });

    async function loadWorkouts(enDay, ptDay = 'Segunda') {
        dayTitle.innerText = ptDay;
        workoutList.innerHTML = '<p class="text-grey">Carregando treinos...</p>';
        const t = localStorage.getItem('kinetic_token');
        try {
            const res = await fetch(`/api/workouts/${enDay}`, {
                headers: { 'Authorization': `Bearer ${t}` }
            });
            if(res.ok) {
                const data = await res.json();
                
                if(data && data.exercises && data.exercises.length > 0) {
                    workoutList.innerHTML = data.exercises.map((ex, i) => `
                        <div style="margin-top: 24px; margin-bottom: 8px; font-size: 0.8rem; color: var(--text-grey); letter-spacing: 1px; text-transform: uppercase;">
                            SERIES 0${i+1} <span style="color: white; font-weight: bold;">${i === 0 ? 'HEAVY COMPOUND' : 'ISOLATION'}</span>
                        </div>
                        <div class="exercise-item glass" style="margin-bottom:16px; padding:0; overflow:hidden;" data-workout-id="${data._id}" data-exercise-id="${ex._id}">
                            ${ex.videoUrl ? `<iframe src="${ex.videoUrl}" style="width:100%; height:180px; border:none; pointer-events:none;" allowfullscreen></iframe>` 
                                : `<img src="${ex.imageUrl || 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80'}" style="width:100%; height:180px; object-fit:cover; display:block;" alt="Orientação">`}
                            <div style="padding: 12px 16px; background: rgba(0,0,0,0.5); color: var(--text-white); font-size: 0.8rem; display: flex; align-items: center; gap: 8px; border-bottom: 1px solid rgba(255,255,255,0.05);">
                                <span style="color: var(--neon-yellow);">▶</span> WATCH VIDEO
                            </div>
                            <div style="padding: 20px 16px; display:flex; align-items:center; gap: 16px;">
                                <div class="ex-icon" style="min-width:48px; height:48px; border-radius:50%; display:flex; align-items:center; justify-content:center; background: #000; color: white; box-shadow: 0 0 10px rgba(0,0,0,0.5);">
                                    🏋️‍♂️
                                </div>
                                <div style="flex:1;">
                                    <h4 style="font-family: var(--font-brand); font-size: 1.6rem; margin-bottom: 4px; text-transform: uppercase;">${ex.name}</h4>
                                    <span class="text-grey">${ex.sets} séries x ${ex.reps} reps</span>
                                    <div style="margin-top: 8px; display: flex; gap: 12px;">
                                        <button onclick="openEditEx('${ex._id}', '${ex.name}', ${ex.sets}, ${ex.reps}, ${ex.weight})" style="background:none; border:none; color:var(--text-grey); font-size:0.8rem; cursor:pointer; text-decoration:underline; font-family: var(--font-body);">Editar</button>
                                        <button onclick="deleteEx('${ex._id}')" style="background:none; border:none; color:var(--error-red); font-size:0.8rem; cursor:pointer; text-decoration:underline; font-family: var(--font-body);">Excluir</button>
                                    </div>
                                </div>
                                <div style="font-family:var(--font-brand); font-size:1.5rem; font-weight:bold; color:var(--neon-yellow);">${ex.weight} kg</div>
                            </div>
                        </div>
                    `).join('');
                    gsap.from("#workout-list .glass", { opacity: 0, y: 20, duration: 0.5, stagger: 0.1 });
                } else {
                    workoutList.innerHTML = `
                        <div class="glass" style="text-align:center; padding: 40px;">
                            <h4 style="margin-bottom: 8px; color: var(--neon-yellow);">DIA DE DESCANSO</h4>
                            <p class="text-grey">Nenhum exercício agendado para ${ptDay.toLowerCase()}.</p>
                        </div>
                    `;
                }
            }
        } catch(e) {
            workoutList.innerHTML = '<p class="error-text">Falha ao carregar os treinos.</p>';
        }
    }

    // --- ADD EXERCISE LOGIC ---
    const addExBtn = document.getElementById('add-ex-btn');
    const closeExBtn = document.getElementById('close-modal-btn');
    const modalEx = document.getElementById('add-ex-modal');
    const formEx = document.getElementById('add-ex-form');

    addExBtn.addEventListener('click', () => {
        modalEx.classList.remove('hidden');
        modalEx.classList.add('active');
        gsap.from(modalEx, { opacity: 0, duration: 0.3 });
    });

    closeExBtn.addEventListener('click', (e) => {
        e.preventDefault();
        modalEx.classList.remove('active');
        modalEx.classList.add('hidden');
    });

    formEx.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = document.getElementById('submit-ex-btn');
        submitBtn.disabled = true;
        submitBtn.innerText = "ADICIONANDO...";

        const payload = {
            name: document.getElementById('ex-name').value,
            sets: Number(document.getElementById('ex-sets').value),
            reps: Number(document.getElementById('ex-reps').value),
            weight: Number(document.getElementById('ex-weight').value)
        };

        try {
            const t = localStorage.getItem('kinetic_token');
            const res = await fetch(`/api/workouts/${activeDayEn}/exercise`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${t}` 
                },
                body: JSON.stringify(payload)
            });
            
            if(res.ok) {
                // Refresh list
                loadWorkouts(activeDayEn, activeDayPt);
                formEx.reset();
                modalEx.classList.remove('active');
                modalEx.classList.add('hidden');
            } else {
                alert('Erro ao adicionar exercício.');
            }
        } catch(e) {
            alert('Falha na comunicação com o servidor.');
        }

        submitBtn.disabled = false;
        submitBtn.innerText = "SALVAR NO TREINO";
    });

    // --- REMOVE / EDIT LOGIC ---
    window.deleteEx = async (exId) => {
        if(!confirm("Certeza que deseja excluir este exercício?")) return;
        const t = localStorage.getItem('kinetic_token');
        try {
            const res = await fetch(`/api/workouts/${activeDayEn}/exercise/${exId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${t}` }
            });
            if(res.ok) loadWorkouts(activeDayEn, activeDayPt);
        } catch(e) {}
    };

    const editExModal = document.getElementById('edit-ex-modal');
    const editExForm = document.getElementById('edit-ex-form');
    document.getElementById('close-edit-modal-btn').addEventListener('click', (e) => {
        e.preventDefault();
        editExModal.classList.remove('active');
        editExModal.classList.add('hidden');
    });

    window.openEditEx = (exId, name, sets, reps, weight) => {
        document.getElementById('edit-ex-id').value = exId;
        document.getElementById('edit-ex-name').value = name;
        document.getElementById('edit-ex-sets').value = sets;
        document.getElementById('edit-ex-reps').value = reps;
        document.getElementById('edit-ex-weight').value = weight;
        editExModal.classList.remove('hidden');
        editExModal.classList.add('active');
    };

    editExForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = document.getElementById('submit-edit-ex-btn');
        submitBtn.disabled = true;
        submitBtn.innerText = "ATUALIZANDO...";

        const exId = document.getElementById('edit-ex-id').value;
        const payload = {
            name: document.getElementById('edit-ex-name').value,
            sets: Number(document.getElementById('edit-ex-sets').value),
            reps: Number(document.getElementById('edit-ex-reps').value),
            weight: Number(document.getElementById('edit-ex-weight').value)
        };

        try {
            const t = localStorage.getItem('kinetic_token');
            const res = await fetch(`/api/workouts/${activeDayEn}/exercise/${exId}`, {
                method: 'PUT',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${t}` 
                },
                body: JSON.stringify(payload)
            });
            if(res.ok) {
                loadWorkouts(activeDayEn, activeDayPt);
                editExModal.classList.remove('active');
                editExModal.classList.add('hidden');
            }
        } catch(e) {}

        submitBtn.disabled = false;
        submitBtn.innerText = "ATUALIZAR EXERCÍCIO";
    });

    // Edit Profile
    document.getElementById('edit-profile-btn').addEventListener('click', () => {
        if(!currentUser) return;
        
        currentStep = 1;
        updateObUI();
        document.querySelectorAll('.onboarding-step').forEach(s => s.classList.add('hidden'));
        document.querySelectorAll('.onboarding-step').forEach(s => s.classList.remove('active'));
        document.getElementById('onboarding-step-1').classList.remove('hidden');
        document.getElementById('onboarding-step-1').classList.add('active');

        document.getElementById('ob-age').value = currentUser.age || '';
        if(currentUser.gender) document.getElementById('ob-gender').value = currentUser.gender;
        document.getElementById('ob-weight').value = currentUser.weight || '';
        document.getElementById('ob-height').value = currentUser.height || '';
        if(currentUser.activityLevel) document.getElementById('ob-activity').value = currentUser.activityLevel;
        if(currentUser.goal) document.getElementById('ob-goal').value = currentUser.goal;

        showOnboarding();
        gsap.from(elements.screenOnboarding, { opacity: 0, duration: 0.5 });
    });

    // Logout
    document.getElementById('logout-btn').addEventListener('click', () => {
        localStorage.removeItem('kinetic_token');
        window.location.reload();
    });

    // Theme Toggle Logic
    const themeToggle = document.getElementById('theme-toggle-btn');
    const themeStatus = document.getElementById('theme-status');
    const currentTheme = localStorage.getItem('kinetic_theme');
    
    if (currentTheme === 'light') {
        document.body.classList.add('light-mode');
        if(themeStatus) themeStatus.innerText = 'LIGHT';
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('light-mode');
            const isLight = document.body.classList.contains('light-mode');
            localStorage.setItem('kinetic_theme', isLight ? 'light' : 'dark');
            themeStatus.innerText = isLight ? 'LIGHT' : 'DARK';
            
            // GSAP pulse on the switch text
            gsap.from(themeStatus, {scale: 1.5, opacity: 0, duration: 0.3});
        });
    }

});
