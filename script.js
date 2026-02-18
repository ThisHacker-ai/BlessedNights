// ========== RAMADAN 1446 JOURNEY - MAIN SCRIPT ==========
// Loads all data from JSON files and powers the interactive journey

// ===== GLOBAL STATE =====
let ramadanState = {
    ramadanYear: 1447,
    currentDay: 1,
    completedDays: [],
    streak: 0,
    theme: 'girl',
    progress: {},
    badges: [],
    totalGoodDeeds: 0,
    duaProgress: {},
    lastVisit: new Date().toDateString()
};

// ===== DATA STORAGE (loaded from JSON) =====
let ramadanCalendar = {};
let duasData = {};
let learningData = {};
let goodDeedsData = {};
let activitiesData = {};


// ===== DEBUG: Check what's loaded =====
window.checkData = function() {
    console.log('📅 CALENDAR:', ramadanCalendar);
    console.log('🤲 DUAS:', duasData);
    console.log('📚 LEARNING:', learningData);
    console.log('⭐ GOOD DEEDS:', goodDeedsData);
    console.log('🎮 ACTIVITIES:', activitiesData);
    
    let msg = '📊 DATA LOADED:\n\n';
    msg += `📅 Calendar: ${Object.keys(ramadanCalendar).length} days\n`;
    msg += `🤲 Duas: ${Object.keys(duasData).length} days\n`;
    msg += `📚 Learning: ${Object.keys(learningData).length} days\n`;
    msg += `⭐ Good Deeds: ${Object.keys(goodDeedsData).length} days\n`;
    msg += `🎮 Activities: ${Object.keys(activitiesData).length} days\n\n`;
    msg += `📖 Day 1 Dua: ${duasData[1]?.translation || 'MISSING'}\n`;
    msg += `📖 Day 1 Learning: ${learningData[1] || 'MISSING'}\n`;
    msg += `📖 Day 1 Deed: ${goodDeedsData[1] || 'MISSING'}`;
    
    alert(msg);
};

// ===== LOAD ALL JSON FILES =====
// ===== LOAD ALL JSON FILES =====
async function loadAllData() {
    try {
        console.log('📂 Loading data files...');
        
        // Load ALL files in parallel
        const [calendar, duas, learning, deeds, activities] = await Promise.all([
            fetch('data/ramadan-calendar.json').then(res => {
                if (!res.ok) throw new Error('Calendar file not found');
                return res.json();
            }),
            fetch('data/duas.json').then(res => {
                if (!res.ok) throw new Error('Duas file not found');
                return res.json();
            }),
            fetch('data/learning.json').then(res => {
                if (!res.ok) throw new Error('Learning file not found');
                return res.json();
            }),
            fetch('data/good-deeds.json').then(res => {
                if (!res.ok) throw new Error('Good deeds file not found');
                return res.json();
            }),
            fetch('data/activities.json').then(res => {
                if (!res.ok) throw new Error('Activities file not found');
                return res.json();
            })
        ]);
        
        // Assign data to global variables
        ramadanCalendar = calendar['1447']?.days || {};
        duasData = duas || {};
        learningData = learning || {};
        goodDeedsData = deeds || {};
        activitiesData = activities || {};
        
        // Debug: Check what loaded
        console.log('✅ All data loaded!');
        console.log('📅 Calendar days:', Object.keys(ramadanCalendar).length);
        console.log('🤲 Duas:', Object.keys(duasData).length);
        console.log('📚 Learning:', Object.keys(learningData).length);
        console.log('⭐ Good Deeds:', Object.keys(goodDeedsData).length);
        console.log('🎮 Activities:', Object.keys(activitiesData).length);
        
        // Verify day 1 data exists
        console.log('📖 Day 1 Dua:', duasData[1]);
        console.log('📖 Day 1 Learning:', learningData[1]);
        console.log('📖 Day 1 Deed:', goodDeedsData[1]);
        
        initApp();
    } catch (error) {
        console.error('❌ Error loading data:', error);
        alert('Error loading data. Using fallback content.');
        useFallbackData();
        initApp();
    }
}

// ===== FALLBACK DATA =====
function useFallbackData() {
    console.log('⚠️ Using fallback data');
    ramadanCalendar = {
        "1": { gregorian: "February 19, 2026", hijriDay: 1, weekday: "Thursday" },
        "2": { gregorian: "February 20, 2026", hijriDay: 2, weekday: "Friday", isJummah: true }
    };
}

// ===== DETERMINE CURRENT DAY =====
function getCurrentDayFromDate() {
    const today = new Date();
    const startDate = new Date('2026-02-19');
    const endDate = new Date('2026-03-20');
    
    if (today < startDate) return 1;
    if (today > endDate) return 30;
    
    const diffTime = today - startDate;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    return Math.min(diffDays + 1, 30);
}

// ===== FORMAT DATE DISPLAY =====
function formatDateDisplay(dayNumber) {
    const date = ramadanCalendar[dayNumber];
    if (!date) return `🌙 Day ${dayNumber} · Ramadan 1447`;
    
    let display = `🌙 Day ${dayNumber} · ${date.hijriDay} Ramadan 1447 · ${date.weekday} · ${date.gregorian}`;
    
    if (date.special) {
        display = `✨ ${date.special} ✨ · ` + display;
    } else if (date.isJummah) {
        display = `Jummah ` + display;
    }
    return display;
}

// ===== CREATE STATION =====
function createStation(day) {
    const station = document.createElement('div');
    station.className = 'station';
    station.textContent = day;
    station.dataset.day = day;
    
    const date = ramadanCalendar[day];
    
    if (date) {
        let tooltipText = `🌙 Day ${day} · ${date.hijriDay} Ramadan 1447 · ${date.weekday}`;
        if (date.special) tooltipText = `✨ ${date.special} ✨ · ` + tooltipText;
        else if (date.isJummah) tooltipText = `Jummah` + tooltipText;
        station.setAttribute('data-tooltip', tooltipText);
    }
    
    if (ramadanState.completedDays.includes(day)) {
        station.classList.add('completed');
    }
    
    if (day === ramadanState.currentDay && !ramadanState.completedDays.includes(day)) {
        station.classList.add('current');
    }
    
    if (day > ramadanState.currentDay && !ramadanState.completedDays.includes(day)) {
        station.classList.add('locked');
    }
    
    if (date?.special) {
        station.classList.add('special');
    } else if (date?.isJummah) {
        station.classList.add('jummah');
    }
    
    station.addEventListener('click', (e) => {
        if (station.classList.contains('current')) {
            openDailyPanel(day);
        }
    });
    
    return station;
}

// ===== RENDER JOURNEY MAP =====
function renderJourneyMap() {
    const row1 = document.getElementById('row1');
    const row2 = document.getElementById('row2');
    const row3 = document.getElementById('row3');
    const row4 = document.getElementById('row4');
    const row5 = document.getElementById('row5');
    
    if (!row1 || !row2 || !row3 || !row4 || !row5) {
        console.error('Journey rows not found!');
        return;
    }
    
    row1.innerHTML = ''; row2.innerHTML = ''; row3.innerHTML = ''; row4.innerHTML = ''; row5.innerHTML = '';

    for (let i = 1; i <= 6; i++) row1.appendChild(createStation(i));
    for (let i = 7; i <= 12; i++) row2.appendChild(createStation(i));
    for (let i = 13; i <= 18; i++) row3.appendChild(createStation(i));
    for (let i = 19; i <= 24; i++) row4.appendChild(createStation(i));
    for (let i = 25; i <= 30; i++) row5.appendChild(createStation(i));

    updateHeaderUI();
    updateSidebar();
}

// ===== OPEN DAILY PANEL =====
function openDailyPanel(day) {
    console.log(`📂 Opening daily panel for day ${day}`);
    
    const journeyCandy = document.querySelector('.journey-candy');
    const dailyPanel = document.getElementById('dailyPanel');
    
    if (journeyCandy) {
        journeyCandy.style.display = 'none';
        console.log('✅ Journey map hidden');
    }
    
    if (dailyPanel) {
        dailyPanel.style.display = 'block';
        console.log('✅ Daily panel shown');
    }
    
    loadDailyContent(day);
}

// ===== LOAD DAILY CONTENT =====
function loadDailyContent(day) {
    const container = document.getElementById('cardsContainer');
    if (!container) return;
    
    container.innerHTML = '';

    // ----- 1. DUA CARD -----
    // ----- 1. DUA CARD -----
// ----- 1. DUA CARD WITH MULTIPLE DUAS -----
let duasHtml = '';

if (Array.isArray(duasData[day])) {
    // Multiple duas in array format
    duasData[day].forEach((dua, index) => {
        duasHtml += `
            <div class="dua-item" style="margin-bottom: 20px; padding-bottom: 15px; ${index < duasData[day].length-1 ? 'border-bottom: 2px dashed #ffcf7a;' : ''}">
                <div class="arabic-big">${dua.arabic}</div>
                <p><i>${dua.translit}</i></p>
                <p>🌸 ${dua.translation}</p>
               </div>
        `;
    });
} else if (typeof duasData[day] === 'object' && duasData[day] !== null) {
    // Single dua object
    duasHtml = `
        <div class="arabic-big">${duasData[day].arabic}</div>
        <p><i>${duasData[day].translit}</i></p>
        <p>🌸 ${duasData[day].translation}</p>
      `;
} else {
    // Fallback
    duasHtml = `
        <div class="arabic-big">رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً</div>
        <p><i>Rabbana atina fid-dunya hasanah</i></p>
        <p>🌸 Our Lord, give us good in this world</p>
    `;
}

const duaCard = document.createElement('div');
duaCard.className = 'candy-card';
duaCard.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
        <h2 style="font-size:1.8rem; margin:0;">🤲 Zikr, Duas & Surahs Today ${day}</h2>
        
    </div>
    ${duasHtml}
    <button class="btn-candy" id="completeDua">🍬 I Recited Them All!</button>
`;
container.appendChild(duaCard);

    // ----- 2. LEARNING CARD -----
    // ----- 2. LEARNING CARD -----
const learningText = learningData[day] || '📖 Reflection: Ramadan helps us become better people.';

// Debug log
console.log(`Day ${day} Learning: "${learningText}"`);

const learnCard = document.createElement('div');
learnCard.className = 'candy-card';
learnCard.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
        <h2 style="font-size:1.8rem; margin:0;">📘 Learn</h2>
    </div>
    <p style="font-size:1.6rem;">📚</p>
    <p style="font-size:1.2rem; font-weight:600;">${learningText}</p>
    <p style="background:#ffdfd5; border-radius:40px; padding:12px;">🤍 Think about it</p>
    <button class="btn-candy" id="completeLearn">✓ Mark Read</button>
`;
container.appendChild(learnCard);

    // ----- 3. GOOD DEED CARD -----
    // ----- 3. GOOD DEED CARD -----
const deed = goodDeedsData[day] || 'Share your snack with someone';

const deedCard = document.createElement('div');
deedCard.className = 'candy-card';
deedCard.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
        <h2 style="font-size:1.8rem; margin:0;">⭐ Deed #${day}</h2>
        
    </div>
    <p style="font-size:2.2rem;">🎁</p>
    <p style="font-size:1.2rem;"><b>${deed}</b></p>
    <button class="btn-candy" id="completeDeed">✨ I Did It!</button>
`;
container.appendChild(deedCard);

    // ----- 4. ACTIVITY CARD - MEMORY GAME -----
    // ----- 4. ACTIVITY CARD - Alternates between Memory and Quiz -----
const activity = activitiesData[day] || {
    type: day % 2 === 1 ? "memory" : "quiz",
    title: day % 2 === 1 ? "Memory Game" : "Quiz Time",
    emoji: day % 2 === 1 ? "🎮" : "❓",
    pairs: ["🏮","🏮","🌙","🌙","⭐","⭐","🕌","🕌"],
    special: "☪️",
    question: "What did you learn today?",
    options: ["Option 1", "Option 2", "Option 3", "Option 4"],
    correct: 0,
    hint: "Read today's Learning card for help!"
};

const activityCard = document.createElement('div');
activityCard.className = 'candy-card';
activityCard.style.padding = "1.2rem";
activityCard.style.background = "#FFF9F0";
activityCard.style.gridColumn = "span 2";

// Activity header with share button
const activityHeader = document.createElement('div');
activityHeader.style.cssText = `
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
`;

const activityTitle = document.createElement('h2');
activityTitle.style.cssText = `
    font-size: 1.5rem;
    margin: 0;
    display: flex;
    align-items: center;
    gap: 8px;
`;
activityTitle.innerHTML = `${activity.emoji} ${activity.title}`;


activityHeader.appendChild(activityTitle);

activityCard.appendChild(activityHeader);





// Activity content based on type
if (activity.type === 'memory') {
    // MEMORY GAME
    const memoryGame = createMemoryGame(activity);
    activityCard.appendChild(memoryGame);
    
    const completeBtn = document.createElement('button');
    completeBtn.className = 'btn-candy';
    completeBtn.id = 'completeActivity';
    completeBtn.style.marginTop = '12px';
    completeBtn.style.fontSize = '1.1rem';
    completeBtn.innerHTML = '✔️ Game Complete! +15 ⭐';
    completeBtn.addEventListener('click', (e) => {
        e.target.classList.add('completed');
        e.target.textContent = 'Completed! 🎮✨';
        ramadanState.totalGoodDeeds += 15;
        
        // Mark activity completion
        if (!ramadanState.progress[`day${day}`]) {
            ramadanState.progress[`day${day}`] = {
                duaCompleted: false,
                learningCompleted: false,
                goodDeedCompleted: false,
                activityCompleted: false
            };
        }
        ramadanState.progress[`day${day}`].activityCompleted = true;
        
        localStorage.setItem('ramadanJourney1446', JSON.stringify(ramadanState));
        
        if (isDayComplete(day) && !ramadanState.completedDays.includes(day)) {
            completeDay(day);
        }
        
        updateSidebar();
    });
    activityCard.appendChild(completeBtn);
    
} else {
    // QUIZ GAME
    const quizGame = createQuizGame(activity, day);
    activityCard.appendChild(quizGame);
    
    // Note: Quiz completion is handled within the quiz component
    // No separate complete button needed
}

container.appendChild(activityCard);

    // ----- 5. SPECIAL CARD (NO MUBARAK AFTER 18TH) -----
    // ----- 5. SPECIAL CARDS - FIXED MOBILE LAYOUT -----
const date = ramadanCalendar[day];
if (date?.special) {
    const specialCard = document.createElement('div');
    specialCard.className = 'candy-card special-card';
    specialCard.style.background = '#fff1bf';
    specialCard.style.gridColumn = "span 2";
    specialCard.style.width = "100%";
    specialCard.style.margin = "0";
    specialCard.style.padding = window.innerWidth <= 600 ? "1rem" : "1.2rem";
    
    // NO MUBARAK for days after 18th Ramadan
    let specialTitle = '🎉 SPECIAL NIGHT';
    let specialIcon = '✨';
    if (day > 18) {
        specialTitle = '✨ Laylatul Qadr';
        specialIcon = '🌙';
        if (day === 19) specialIcon = '🌙✨';
        if (day === 21) specialIcon = '✨🌙';
        if (day === 23) specialIcon = '🌟🌙';
        if (day === 27) specialIcon = '💫🌙';
    }
    
    specialCard.innerHTML = `
        <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
            <span style="font-size: ${window.innerWidth <= 600 ? '2rem' : '2.5rem'};">${specialIcon}</span>
            <div style="flex: 1;">
                <h2 style="font-size: ${window.innerWidth <= 600 ? '1.3rem' : '1.6rem'}; margin: 0; color: #8b5a2b;">${specialTitle}</h2>
                <p style="font-size: ${window.innerWidth <= 600 ? '1rem' : '1.1rem'}; margin: 5px 0 0 0; color: #6d4c41;">${date.special}</p>
            </div>
            <button class="btn-candy" onclick="awardBadge('laylatul-${day}')" 
                    style="margin: 0; padding: ${window.innerWidth <= 600 ? '8px 16px' : '10px 20px'}; font-size: ${window.innerWidth <= 600 ? '0.9rem' : '1rem'}; width: auto; min-width: 120px;">
                🌟 Grab Badge
            </button>
        </div>
    `;
    container.appendChild(specialCard);
    
} else if (date?.isJummah) {
    const jummahCard = document.createElement('div');
    jummahCard.className = 'candy-card jummah-card';
    jummahCard.style.background = '#ffeabb';
    jummahCard.style.gridColumn = "span 2";
    jummahCard.style.width = "100%";
    jummahCard.style.margin = "0";
    jummahCard.style.padding = window.innerWidth <= 600 ? "1rem" : "1.2rem";
    
    // Different Jummah icons based on which Jummah
    let jummahIcon = '';
    if (day === 2) jummahIcon = '✨';
    if (day === 9) jummahIcon = '🌟';
    if (day === 16) jummahIcon = '💫';
    if (day === 23) jummahIcon = '🌙';
    if (day === 30) jummahIcon = '🎉';
    
    jummahCard.innerHTML = `
        <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
            <span style="font-size: ${window.innerWidth <= 600 ? '2rem' : '2.2rem'};">${jummahIcon}</span>
            <div style="flex: 1;">
                <h2 style="font-size: ${window.innerWidth <= 600 ? '1.3rem' : '1.5rem'}; margin: 0; color: #8b5a2b;">Jummah Mubarak</h2>
                <p style="font-size: ${window.innerWidth <= 600 ? '0.9rem' : '1rem'}; margin: 5px 0 0 0; color: #6d4c41;">Blessed Friday • Day ${day}</p>
            </div>
            <button class="btn-candy" onclick="awardBadge('jummah-${day}')"
                    style="margin: 0; padding: ${window.innerWidth <= 600 ? '8px 16px' : '10px 20px'}; font-size: ${window.innerWidth <= 600 ? '0.9rem' : '1rem'}; width: auto; min-width: 100px;">
                📿 Badge
            </button>
        </div>
    `;
    container.appendChild(jummahCard);
}

    attachCompletionHandlers();
}

// ===== MEMORY GAME COMPONENT =====
function createMemoryGame(activity) {
    function shuffleArray(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    const gameContainer = document.createElement('div');
    gameContainer.className = 'memory-game-container';

    const grid = document.createElement('div');
    grid.className = 'memory-grid';

    const gameIcons = shuffleArray([...activity.pairs, activity.special]);
    
    let tiles = gameIcons.map((icon, index) => ({
        id: index,
        icon: icon,
        matched: false,
        flipped: false,
        element: null
    }));

    let firstIndex = null;
    let lockBoard = false;
    let flipTimer = null;

    function renderGrid() {
        grid.innerHTML = '';
        
        tiles.forEach((tile, index) => {
            const tileDiv = document.createElement('div');
            tileDiv.className = 'memory-tile';
            
            if (tile.matched) {
                tileDiv.classList.add('matched');
                tileDiv.textContent = tile.icon;
            } else if (tile.flipped) {
                tileDiv.classList.add('flipped');
                tileDiv.textContent = tile.icon;
            } else {
                tileDiv.classList.add('question');
                tileDiv.textContent = '❓';
            }
            
            tileDiv.dataset.index = index;
            tile.element = tileDiv;
            
            tileDiv.addEventListener('click', (e) => {
                e.stopPropagation();
                if (lockBoard) return;
                if (tile.matched) return;
                if (tile.flipped) return;
                
                tile.flipped = true;
                renderGrid();
                
                if (firstIndex === null) {
                    firstIndex = index;
                } else {
                    const firstTile = tiles[firstIndex];
                    const secondTile = tiles[index];
                    
                    if (firstTile.icon === secondTile.icon) {
                        firstTile.matched = true;
                        secondTile.matched = true;
                        firstTile.flipped = false;
                        secondTile.flipped = false;
                        firstIndex = null;
                        renderGrid();
                        
                        if (tiles.every(t => t.matched)) {
                            setTimeout(() => {
                                alert('🎉 You won! +15⭐');
                                ramadanState.totalGoodDeeds += 15;
                                localStorage.setItem('ramadanJourney1446', JSON.stringify(ramadanState));
                                updateSidebar();
                            }, 200);
                        }
                    } else {
                        lockBoard = true;
                        flipTimer = setTimeout(() => {
                            firstTile.flipped = false;
                            tiles[index].flipped = false;
                            firstIndex = null;
                            lockBoard = false;
                            renderGrid();
                        }, 700);
                    }
                }
            });
            
            grid.appendChild(tileDiv);
        });
    }

    renderGrid();
    gameContainer.appendChild(grid);

    const statusBar = document.createElement('div');
    statusBar.className = 'memory-status-bar';

    const pairsLeft = document.createElement('div');
    pairsLeft.className = 'memory-pairs-left';
    pairsLeft.innerHTML = `🏮 <span>4</span> left`;

    const resetBtn = document.createElement('button');
    resetBtn.className = 'memory-reset-btn';
    resetBtn.innerHTML = '🔄';
    resetBtn.addEventListener('click', () => {
        const newIcons = shuffleArray([...activity.pairs, activity.special]);
        tiles = newIcons.map((icon, index) => ({
            id: index,
            icon: icon,
            matched: false,
            flipped: false,
            element: null
        }));
        firstIndex = null;
        lockBoard = false;
        clearTimeout(flipTimer);
        renderGrid();
    });

    statusBar.appendChild(pairsLeft);
    statusBar.appendChild(resetBtn);
    gameContainer.appendChild(statusBar);

    function updatePairsCount() {
        const matchedCount = tiles.filter(t => t.matched).length;
        const left = 4.5 - (matchedCount / 2);
        const span = pairsLeft.querySelector('span');
        if (span) {
            if (left === 0.5) span.textContent = '½';
            else if (left === 0) span.textContent = '0';
            else span.textContent = Math.floor(left);
        }
    }

    const originalRender = renderGrid;
    renderGrid = function() {
        originalRender.call(this);
        updatePairsCount();
    }.bind(this);

    return gameContainer;
}

// ===== CHECK IF DAY IS COMPLETED (ANY 1 ACTIVITY) =====
function isDayComplete(day) {
    const progress = ramadanState.progress[`day${day}`];
    if (!progress) return false;
    
    // ✅ DAY IS COMPLETE IF AT LEAST 1 ACTIVITY IS DONE!
    return (
        progress.duaCompleted === true ||
        progress.learningCompleted === true ||
        progress.goodDeedCompleted === true ||
        progress.activityCompleted === true
    );
}

// ===== COMPLETE A DAY =====
// ===== COMPLETE A DAY =====
// ===== COMPLETE A DAY =====
function completeDay(day) {
    console.log(`🎉 Day ${day} COMPLETED!`);
    
    if (!ramadanState.completedDays.includes(day)) {
        ramadanState.completedDays.push(day);
        updateStreak();
        
        // Show completion celebration for all days EXCEPT Day 30
        if (day !== 30) {
            showCompletionCelebration(day);
        }
        // For Day 30: NO POPUP, just let the certificate button appear
        // The button visibility is handled in updateSidebar()
    }
}
// ===== UPDATE STREAK =====
function updateStreak() {
    const completed = [...ramadanState.completedDays].sort((a,b) => a - b);
    if (completed.length === 0) {
        ramadanState.streak = 0;
        return;
    }
    
    let streak = 1;
    let today = ramadanState.currentDay;
    
    if (!completed.includes(today)) {
        ramadanState.streak = 0;
        return;
    }
    
    for (let i = today - 1; i >= 1; i--) {
        if (completed.includes(i)) {
            streak++;
        } else {
            break;
        }
    }
    
    ramadanState.streak = streak;
    console.log(`🔥 Current streak: ${streak} days`);
}

// ===== QUIZ COMPONENT =====
// ===== QUIZ COMPONENT - FIXED WITH VISUAL FEEDBACK =====
function createQuizGame(activity, day) {
    const quizContainer = document.createElement('div');
    quizContainer.className = 'quiz-container';

    let answered = false;
    let correctAnswer = activity.correct; // Index of correct answer (0,1,2,3)

    const question = document.createElement('p');
    question.style.fontSize = '1.2rem';
    question.style.fontWeight = '600';
    question.style.marginBottom = '15px';
    question.innerText = activity.question;
    quizContainer.appendChild(question);

    const optionsWrap = document.createElement('div');
    optionsWrap.style.display = 'grid';
    optionsWrap.style.gap = '10px';
    optionsWrap.style.marginTop = '10px';

    activity.options.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.className = 'btn-candy';
        btn.innerText = opt;
        btn.style.transition = 'all 0.2s';
        btn.style.position = 'relative';

        btn.addEventListener('click', () => {
            if (answered) return; // Prevent multiple answers
            answered = true;

            // Disable all buttons
            optionsWrap.querySelectorAll('button').forEach(b => b.disabled = true);

            // Style the clicked button based on correct/incorrect
            if (index === correctAnswer) {
                // ✅ CORRECT ANSWER - Green
                btn.style.background = '#4CAF50';
                btn.style.borderBottomColor = '#2E7D32';
                btn.style.transform = 'scale(1.05)';
                btn.innerHTML = opt + ' ✅';
                
                // Add success message
                const successMsg = document.createElement('p');
                successMsg.style.color = '#4CAF50';
                successMsg.style.fontWeight = 'bold';
                successMsg.style.marginTop = '10px';
                successMsg.innerText = '🎉 Correct! +10 ⭐';
                quizContainer.appendChild(successMsg);
                
                ramadanState.totalGoodDeeds += 10;
            } else {
                // ❌ WRONG ANSWER - Red
                btn.style.background = '#f44336';
                btn.style.borderBottomColor = '#b71c1c';
                btn.innerHTML = opt + ' ❌';
                
                // Find and highlight the correct answer
                optionsWrap.querySelectorAll('button').forEach((b, i) => {
                    if (i === correctAnswer) {
                        b.style.background = '#4CAF50';
                        b.style.borderBottomColor = '#2E7D32';
                        b.innerHTML = activity.options[i] + ' ✅';
                    }
                });
                
                // Add try again message
                const tryAgainMsg = document.createElement('p');
                tryAgainMsg.style.color = '#f44336';
                tryAgainMsg.style.fontWeight = 'bold';
                tryAgainMsg.style.marginTop = '10px';
                tryAgainMsg.innerText = '💪 Keep trying! Better luck tomorrow!';
                quizContainer.appendChild(tryAgainMsg);
            }

            // ✅ MARK ACTIVITY COMPLETE (even if wrong - they tried!)
            if (!ramadanState.progress[`day${day}`]) {
                ramadanState.progress[`day${day}`] = {
                    duaCompleted: false,
                    learningCompleted: false,
                    goodDeedCompleted: false,
                    activityCompleted: false
                };
            }

            ramadanState.progress[`day${day}`].activityCompleted = true;

            // ✅ COMPLETE DAY IF ELIGIBLE
            if (isDayComplete(day) && !ramadanState.completedDays.includes(day)) {
                completeDay(day);
            }

            localStorage.setItem('ramadanJourney1446', JSON.stringify(ramadanState));
            updateSidebar();
        });

        optionsWrap.appendChild(btn);
    });

    quizContainer.appendChild(optionsWrap);

    if (activity.hint) {
        const hint = document.createElement('p');
        hint.style.marginTop = '12px';
        hint.style.fontSize = '0.95rem';
        hint.style.opacity = '0.8';
        hint.style.fontStyle = 'italic';
        hint.innerText = `💡 ${activity.hint}`;
        quizContainer.appendChild(hint);
    }

    return quizContainer;
}


// ===== COMPLETION HANDLER - 1 ACTIVITY COMPLETES THE DAY! =====
function completionHandler(e) {
    e.target.classList.add('completed');
    e.target.textContent = 'Completed!';
    
    const day = ramadanState.currentDay;
    
    if (!ramadanState.progress[`day${day}`]) {
        ramadanState.progress[`day${day}`] = {
            duaCompleted: false,
            learningCompleted: false,
            goodDeedCompleted: false,
            activityCompleted: false
        };
    }
    
    // Mark specific activity
    if (e.target.id === 'completeDua') {
        ramadanState.progress[`day${day}`].duaCompleted = true;
        ramadanState.duaProgress[`day${day}`] = true;
    }
    if (e.target.id === 'completeLearn') {
        ramadanState.progress[`day${day}`].learningCompleted = true;
    }
    if (e.target.id === 'completeDeed') {
        ramadanState.progress[`day${day}`].goodDeedCompleted = true;
        ramadanState.totalGoodDeeds += 1;
    }
    if (e.target.id === 'completeActivity') {
        ramadanState.progress[`day${day}`].activityCompleted = true;
        ramadanState.totalGoodDeeds += 15;
    }
    
    // ✅ DAY COMPLETES IF ANY 1 ACTIVITY IS DONE!
    if (isDayComplete(day) && !ramadanState.completedDays.includes(day)) {
        completeDay(day);
    }
    
    localStorage.setItem('ramadanJourney1446', JSON.stringify(ramadanState));
    updateSidebar();
    checkAndAwardBadges();
}

function attachCompletionHandlers() {
    setTimeout(() => {
        document.querySelectorAll('.btn-candy').forEach(btn => {
            btn.removeEventListener('click', completionHandler);
            btn.addEventListener('click', completionHandler);
        });
    }, 60);
}

// ===== BADGE SYSTEM =====
const BADGES = {
    'first-day': { name: '🌟 First Day', icon: '🌟', condition: (s) => s.completedDays.includes(1) },
    '7-day-streak': { name: '🔥 7-Day Streak', icon: '🔥', condition: (s) => s.streak >= 7 },
    '30-day-streak': { name: '🏆 Ramadan Champion', icon: '🏆', condition: (s) => s.streak >= 30 },
    'jummah-2': { name: 'Jummah 1', icon: '', condition: (s) => s.completedDays.includes(2) },
    'jummah-9': { name: 'Jummah 2', icon: '', condition: (s) => s.completedDays.includes(9) },
    'jummah-16': { name: 'Jummah 3', icon: '', condition: (s) => s.completedDays.includes(16) },
    'jummah-23': { name: 'Jummah 4', icon: '', condition: (s) => s.completedDays.includes(23) },
    'jummah-30': { name: 'Jummah 5', icon: '', condition: (s) => s.completedDays.includes(30) },
    'laylatul-19': { name: '🌙 Laylatul Qadr (19)', icon: '🌙', condition: (s) => s.completedDays.includes(19) },
    'laylatul-21': { name: '🌙 Laylatul Qadr (21)', icon: '🌙', condition: (s) => s.completedDays.includes(21) },
    'laylatul-23': { name: '🌙 Laylatul Qadr (23)', icon: '🌙', condition: (s) => s.completedDays.includes(23) },
    'laylatul-27': { name: '✨ Laylatul Qadr (27)', icon: '✨', condition: (s) => s.completedDays.includes(27) },
    'wiladat': { name: '👑 Imam Hassan (AS)', icon: '👑', condition: (s) => s.completedDays.includes(15) },
    'good-deeds-10': { name: '💚 10 Good Deeds', icon: '💚', condition: (s) => s.totalGoodDeeds >= 10 },
    'good-deeds-50': { name: '💚 50 Good Deeds', icon: '💚', condition: (s) => s.totalGoodDeeds >= 50 },
    'good-deeds-100': { name: '💚 100 Good Deeds', icon: '💚', condition: (s) => s.totalGoodDeeds >= 100 }
};

// ===== AWARD BADGE (called from buttons) =====
window.awardBadge = function(badgeKey) {
    if (!ramadanState.badges) ramadanState.badges = [];
    
    if (!ramadanState.badges.includes(badgeKey)) {
        ramadanState.badges.push(badgeKey);
        const badge = BADGES[badgeKey];
        if (badge) {
            console.log(`🏆 BADGE EARNED: ${badge.name} ${badge.icon}`);
            showBadgeCelebration([badge]);
        }
    }
    
    localStorage.setItem('ramadanJourney1446', JSON.stringify(ramadanState));
    updateBadgeDisplay();
};

// ===== CHECK AND AWARD BADGES =====
function checkAndAwardBadges() {
    if (!ramadanState.badges) ramadanState.badges = [];
    let newBadges = [];
    
    Object.entries(BADGES).forEach(([key, badge]) => {
        if (!ramadanState.badges.includes(key) && badge.condition(ramadanState)) {
            ramadanState.badges.push(key);
            newBadges.push(badge);
            console.log(`🏆 BADGE EARNED: ${badge.name} ${badge.icon}`);
        }
    });
    
    if (newBadges.length > 0) {
        showBadgeCelebration(newBadges);
    }
    
    updateBadgeDisplay();
}

// ===== UPDATE BADGE DISPLAY =====
function updateBadgeDisplay() {
    const jummahBadge = document.getElementById('badgeJummah');
    if (jummahBadge) {
        const hasJummah = ramadanState.badges?.some(b => b.startsWith('jummah')) || false;
        jummahBadge.style.opacity = hasJummah ? '1' : '0.7';
        jummahBadge.style.background = hasJummah ? '#ffd966' : '#ffeec2';
        jummahBadge.style.boxShadow = hasJummah ? '0 8px 0 #dbb786' : '0 8px 0 #dbb786';
    }
    
    const laylatulBadge = document.getElementById('badgeLaylatul');
    if (laylatulBadge) {
        const hasLaylatul = ramadanState.badges?.some(b => b.startsWith('laylatul')) || false;
        laylatulBadge.style.opacity = hasLaylatul ? '1' : '0.7';
        laylatulBadge.style.background = hasLaylatul ? '#ffd966' : '#ffeec2';
    }
    
    const streakBadge = document.getElementById('badge7day');
    if (streakBadge) {
        const hasStreak = ramadanState.badges?.includes('7-day-streak') || false;
        streakBadge.style.opacity = hasStreak ? '1' : '0.7';
        streakBadge.style.background = hasStreak ? '#ffd966' : '#ffeec2';
    }
}

// ===== SHOW DAY COMPLETION CELEBRATION =====
function showCompletionCelebration(day) {
    const celebration = document.createElement('div');
    celebration.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(145deg, #ffd966, #ffeaa5);
        padding: 30px 50px;
        border-radius: 80px;
        border: 12px solid white;
        box-shadow: 0 20px 0 #b68b40;
        z-index: 9999;
        text-align: center;
        animation: popIn 0.5s;
    `;
    
    // NO MUBARAK after 18th Ramadan
    let message = `Day ${day} Complete!`;
    if (day > 18) {
        message = ` Laylatul Qadr - Day ${day} `;
    }
    
    celebration.innerHTML = `
        <h1 style="font-size: 3rem; margin-bottom: 10px;"></h1>
        <h2 style="font-size: 2.5rem; color: #5e3c1f;">${message}</h2>
        <p style="font-size: 1.5rem; margin-top: 10px;"></p>
    `;
    
    document.body.appendChild(celebration);
    
    setTimeout(() => {
        celebration.style.animation = 'popOut 0.3s';
        setTimeout(() => celebration.remove(), 300);
    }, 3000);
}

// ===== SHOW BADGE CELEBRATION =====
// ===== SHOW BADGE CELEBRATION - MOBILE OPTIMIZED =====
function showBadgeCelebration(badges) {
    badges.forEach((badge, index) => {
        setTimeout(() => {
            const badgePop = document.createElement('div');
            badgePop.style.cssText = `
                position: fixed;
                ${window.innerWidth <= 600 ? 'bottom: 20px; left: 50%; transform: translateX(-50%); width: 90%; max-width: 320px;' : 'top: 30%; right: 20px;'};
                background: linear-gradient(145deg, #ffd700, #ffb347);
                padding: ${window.innerWidth <= 600 ? '16px 20px' : '15px 25px'};
                border-radius: 60px;
                border: 6px solid white;
                box-shadow: 0 10px 0 #b87e4a;
                z-index: 100000;
                animation: ${window.innerWidth <= 600 ? 'slideUp 0.5s' : 'slideIn 0.5s'};
                display: flex;
                align-items: center;
                gap: 15px;
                box-sizing: border-box;
            `;
            
            // Adjust for multiple badges on mobile
            if (window.innerWidth <= 600) {
                badgePop.style.bottom = `${20 + (index * 80)}px`;
            }
            
            badgePop.innerHTML = `
                <span style="font-size: ${window.innerWidth <= 600 ? '2.2rem' : '2.5rem'};">${badge.icon || '🏆'}</span>
                <div style="flex: 1;">
                    <h3 style="font-size: ${window.innerWidth <= 600 ? '1.1rem' : '1.3rem'}; color: #3a270f; margin-bottom: 4px;">🏆 Badge Earned!</h3>
                    <p style="font-size: ${window.innerWidth <= 600 ? '0.95rem' : '1.1rem'}; font-weight: bold; color: #5e3c1f;">${badge.name}</p>
                </div>
                <button onclick="this.parentElement.remove()" style="background: rgba(255,255,255,0.3); border: 3px solid white; border-radius: 50%; width: 36px; height: 36px; font-size: 1.2rem; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; cursor: pointer;">✕</button>
            `;
            
            document.body.appendChild(badgePop);
            
            // Auto-remove after 4 seconds
            setTimeout(() => {
                if (badgePop.parentNode) {
                    badgePop.style.animation = window.innerWidth <= 600 ? 'slideDown 0.3s' : 'slideOut 0.3s';
                    setTimeout(() => badgePop.remove(), 300);
                }
            }, 4000);
            
            // Swipe to dismiss on mobile
            if (window.innerWidth <= 600) {
                let startX;
                badgePop.addEventListener('touchstart', (e) => {
                    startX = e.touches[0].clientX;
                });
                
                badgePop.addEventListener('touchmove', (e) => {
                    if (!startX) return;
                    const diff = e.touches[0].clientX - startX;
                    if (diff > 50) {
                        badgePop.style.animation = 'slideOut 0.3s';
                        setTimeout(() => badgePop.remove(), 300);
                    }
                });
            }
            
        }, index * 300); // Shorter delay between badges
    });
}

// ===== UPDATE UI =====
function updateHeaderUI() {
    const el = document.getElementById('currentDayDisplay');
    if (el) el.innerHTML = formatDateDisplay(ramadanState.currentDay);
    
    const daysCompleted = document.getElementById('daysCompletedStat');
    if (daysCompleted) daysCompleted.innerHTML = `⭐ ${ramadanState.completedDays.length}/30`;
    
    const streakStat = document.getElementById('streakStat');
    if (streakStat) streakStat.innerHTML = `🔥 ${ramadanState.streak}`;
}

// ===== UPDATE UI =====
// ===== UPDATE UI =====
// ===== UPDATE UI =====
function updateSidebar() {
    const sidebarDays = document.getElementById('sidebarDays');
    if (sidebarDays) sidebarDays.innerText = ramadanState.completedDays.length;
    
    const sidebarStreak = document.getElementById('sidebarStreak');
    if (sidebarStreak) sidebarStreak.innerText = ramadanState.streak;
    
    const totalGoodDeeds = document.getElementById('totalGoodDeeds');
    if (totalGoodDeeds) totalGoodDeeds.innerText = ramadanState.totalGoodDeeds;
    
    const sidebarDaysComplete = document.getElementById('sidebarDaysComplete');
    if (sidebarDaysComplete) sidebarDaysComplete.innerText = ramadanState.completedDays.length;
    
    const duaProgress = document.getElementById('duaProgress');
    if (duaProgress) duaProgress.value = ramadanState.completedDays.length;
    
    const tomorrow = ramadanState.currentDay + 1;
    if (tomorrow <= 30) {
        const tomorrowPreview = document.getElementById('tomorrowPreview');
        if (tomorrowPreview) tomorrowPreview.innerText = `Day ${tomorrow}`;
        
        const gregorianPreview = document.getElementById('gregorianPreview');
        if (gregorianPreview) gregorianPreview.innerText = ramadanCalendar[tomorrow]?.gregorian || '';
    }
    
    // ✅ Show certificate button ONLY on Day 30 AND when completed
    const certBtn = document.getElementById('certificate-sidebar-btn');
    if (certBtn) {
        if (ramadanState.currentDay === 30 && ramadanState.completedDays.includes(30)) {
            certBtn.style.display = 'block';
            console.log('✅ Certificate button shown - Day 30 completed!');
        } else {
            certBtn.style.display = 'none';
        }
    }
    
    updateHeaderUI();
}

// ===== AUTO ADVANCE =====
function autoAdvanceDay() {
    const todayStr = new Date().toDateString();
    if (ramadanState.lastVisit !== todayStr) {
        const realDay = getCurrentDayFromDate();
        if (realDay > ramadanState.currentDay) {
            ramadanState.currentDay = realDay;
            ramadanState.lastVisit = todayStr;
            localStorage.setItem('ramadanJourney1446', JSON.stringify(ramadanState));
            renderJourneyMap();
        }
    }
}

// ===== THEME TOGGLE =====
function setTheme(theme) {
    const body = document.body;
    if (theme === 'boy') {
        body.classList.add('boy-mode');
        body.classList.remove('girl-mode');
        const boyBtn = document.getElementById('boyBtn');
        const girlBtn = document.getElementById('girlBtn');
        if (boyBtn) boyBtn.classList.add('active');
        if (girlBtn) girlBtn.classList.remove('active');
    } else {
        body.classList.add('girl-mode');
        body.classList.remove('boy-mode');
        const girlBtn = document.getElementById('girlBtn');
        const boyBtn = document.getElementById('boyBtn');
        if (girlBtn) girlBtn.classList.add('active');
        if (boyBtn) boyBtn.classList.remove('active');
    }
    ramadanState.theme = theme;
    localStorage.setItem('ramadanJourney1446', JSON.stringify(ramadanState));
}

// ===== END OF RAMADAN CELEBRATION (DAY 30) =====
// ===== END OF RAMADAN CELEBRATION (DAY 30) =====
function showEndOfRamadanCelebration() {
    // Create full-screen celebration
    const celebration = document.createElement('div');
    celebration.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(145deg, #2c5e53, #17403a);
        z-index: 99999;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        animation: fadeIn 1s;
        padding: 20px;
        box-sizing: border-box;
    `;

    // Add floating decorations
    for (let i = 0; i < 30; i++) {
        setTimeout(() => {
            const star = document.createElement('span');
            star.innerHTML = ['✨','🌟','⭐','🌙','🕌','☪️'][Math.floor(Math.random() * 6)];
            star.style.cssText = `
                position: absolute;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                font-size: ${Math.random() * 3 + 2}rem;
                animation: floatStar ${Math.random() * 3 + 2}s infinite alternate;
                opacity: 0.8;
                pointer-events: none;
            `;
            celebration.appendChild(star);
        }, i * 50);
    }

    // Calculate achievements
    const totalDuas = Object.keys(ramadanState.duaProgress || {}).length;
    const hasLaylatul = ramadanState.badges?.some(b => b.startsWith('laylatul')) || false;
    const hasAllJummah = ['jummah-2','jummah-9','jummah-16','jummah-23','jummah-30']
        .every(b => ramadanState.badges?.includes(b));

    // Main content
    const content = document.createElement('div');
    content.style.cssText = `
        background: rgba(255, 255, 255, 0.95);
        padding: 50px 40px;
        border-radius: 100px;
        border: 16px solid #ffcf7a;
        box-shadow: 0 30px 0 #5a6e3f, 0 40px 50px rgba(0,0,0,0.4);
        text-align: center;
        max-width: 800px;
        width: 90%;
        animation: popIn 0.8s;
        position: relative;
        z-index: 100000;
    `;

    content.innerHTML = `
        <div style="font-size: 5rem; margin-bottom: 20px; line-height: 1;">
            🎉✨🎊🌙✨🎉
        </div>
        
        <h1 style="font-size: 4rem; color: #2c5e53; margin-bottom: 20px; text-shadow: 6px 6px 0 #ffeec2;">
            RAMADAN COMPLETE!
        </h1>
        
        <h2 style="font-size: 2.5rem; color: #b87e4a; margin-bottom: 30px; font-weight: 700;">
            🌙 You did it! 30 days of blessings! 🌙
        </h2>
        
        <div style="display: flex; justify-content: center; gap: 30px; flex-wrap: wrap; margin: 40px 0;">
            <div style="background: #ffdbeb; padding: 20px; border-radius: 60px; border: 8px solid white; box-shadow: 0 10px 0 #e68a9e; min-width: 150px;">
                <div style="font-size: 3rem;">📿</div>
                <div style="font-size: 1.8rem; font-weight: bold;">${totalDuas}/30</div>
                <div style="font-size: 1.1rem;">Duas Recited</div>
            </div>
            
            <div style="background: #d4f5d4; padding: 20px; border-radius: 60px; border: 8px solid white; box-shadow: 0 10px 0 #8fb36a; min-width: 150px;">
                <div style="font-size: 3rem;">⭐</div>
                <div style="font-size: 1.8rem; font-weight: bold;">${ramadanState.totalGoodDeeds || 0}</div>
                <div style="font-size: 1.1rem;">Good Deeds</div>
            </div>
            
            <div style="background: #ffeaa5; padding: 20px; border-radius: 60px; border: 8px solid white; box-shadow: 0 10px 0 #dbb786; min-width: 150px;">
                <div style="font-size: 3rem;">🔥</div>
                <div style="font-size: 1.8rem; font-weight: bold;">${ramadanState.streak || 0}</div>
                <div style="font-size: 1.1rem;">Day Streak</div>
            </div>
        </div>
        
        <div style="background: #fff9e6; padding: 30px; border-radius: 80px; margin: 30px 0; border: 8px dashed #ffb3c6;">
            <p style="font-size: 1.8rem; font-weight: bold; color: #4a3b4c; margin-bottom: 15px;">
                🏆 Your Ramadan Rewards 🏆
            </p>
            <div style="display: flex; justify-content: center; gap: 20px; flex-wrap: wrap; font-size: 2rem;">
                ${hasLaylatul ? '<span style="background: #ffd966; padding: 15px; border-radius: 50px; border: 6px solid white;">🌙 Laylatul Qadr</span>' : ''}
                ${hasAllJummah ? '<span style="background: #ffd966; padding: 15px; border-radius: 50px; border: 6px solid white;">📅 All Jummahs</span>' : ''}
                ${ramadanState.completedDays.length === 30 ? '<span style="background: #ffd966; padding: 15px; border-radius: 50px; border: 6px solid white;">🌟 30 Days Complete</span>' : ''}
                ${ramadanState.badges?.includes('7-day-streak') ? '<span style="background: #ffd966; padding: 15px; border-radius: 50px; border: 6px solid white;">🔥 7-Day Streak</span>' : ''}
            </div>
        </div>
        
        <p style="font-size: 2rem; color: #5e3c1f; margin: 30px 0 20px; font-style: italic;">
            "Indeed, with hardship comes ease." 📖
        </p>
        
        <div style="display: flex; gap: 20px; justify-content: center; margin-top: 30px;">
            <button onclick="this.closest('div[style*=\\'fixed\\']').remove(); document.querySelector('.journey-candy').style.display = 'block'; document.getElementById('dailyPanel').style.display = 'none';" 
                    style="background: #ffb3c6; border: none; border-bottom: 12px solid #d48d8d; font-size: 1.8rem; padding: 20px 50px; border-radius: 80px; color: #4a3b4c; font-weight: bold; border: 6px solid white; cursor: pointer; transition: 0.05s;">
                🕌 View My Journey
            </button>
            <button onclick="generateDay30Certificate()" 
                    style="background: #ffeac1; border: none; border-bottom: 12px solid #dba959; font-size: 1.8rem; padding: 20px 50px; border-radius: 80px; color: #4a3b4c; font-weight: bold; border: 6px solid white; cursor: pointer; transition: 0.05s;">
                🎨 Get Your Ramadan Certificate 🎨
            </button>
        </div>
        
        <p style="font-size: 1.2rem; color: #6d495c; margin-top: 40px;">
            ✨ May Allah accept your fasting and prayers. See you next Ramadan! ✨
        </p>
    `;

    celebration.appendChild(content);
    document.body.appendChild(celebration);

    // Add confetti effect
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.style.cssText = `
                position: fixed;
                left: ${Math.random() * 100}%;
                top: -10px;
                font-size: ${Math.random() * 2 + 1.5}rem;
                animation: confettiFall ${Math.random() * 2 + 2}s linear forwards;
                pointer-events: none;
                z-index: 100001;
            `;
            confetti.innerHTML = ['✨','🌟','⭐','🌙','🕌','☪️','🎉','🎊'][Math.floor(Math.random() * 8)];
            document.body.appendChild(confetti);
            
            setTimeout(() => confetti.remove(), 4000);
        }, i * 30);
    }
}

console.log('currentDay:', ramadanState.currentDay);
console.log('completedDays:', ramadanState.completedDays);
console.log('includes 30?', ramadanState.completedDays.includes(30));


// ===== GENERATE RAMADAN CERTIFICATE - PERFECT MOBILE LAYOUT =====
// ===== GENERATE RAMADAN CERTIFICATE - MOBILE FIRST, PERFECT FIT =====
// ===== GENERATE RAMADAN CERTIFICATE - IN-PAGE, NO POPUP, PERFECT MOBILE =====
// ===== GENERATE RAMADAN CERTIFICATE - COMPLETELY REWRITTEN =====
// ===== GENERATE CERTIFICATE - SAME AS DAY COMPLETION POPUP =====
// ===== GENERATE CERTIFICATE - 100% STANDALONE, NO DEPENDENCIES =====
// ===== GENERAL CERTIFICATE - NO SAVED DATA NEEDED! =====
// ===== DAY 30 CERTIFICATE - ONLY ON LAST DAY! =====
// ===== GENERIC CERTIFICATE - WORKS ON ANY DEVICE, ANY TIME =====
window.generateDay30Certificate = function() {
    // 🚫 GUARD CLAUSE - Only allow on Day 30!
    if (ramadanState.currentDay !== 30 || !ramadanState.completedDays.includes(30)) {
        alert("✨ MashaAllah! You're doing great! ✨\n\nThis special certificate is only available after completing all 30 days of Ramadan. Keep going on your journey! 🌙");
        return;
    }
    
    const name = prompt("Enter child's name for certificate:", "My Ramadan Hero");
    if (!name) return;
    
    // Get today's date
    const today = new Date();
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    const todayDate = today.toLocaleDateString('en-US', options);
    
    // Create certificate popup - GENERIC, NO STATS
    const certificate = document.createElement('div');
    certificate.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(145deg, #fff9e6, #ffe4d6);
        padding: 25px 20px;
        border-radius: 40px;
        border: 8px solid #ffcf7a;
        box-shadow: 0 15px 0 #5a6e3f;
        z-index: 999999;
        text-align: center;
        animation: certFadeIn 0.3s;
        max-width: 90%;
        width: 360px;
        max-height: 90vh;
        overflow-y: auto;
        font-family: 'Fredoka', 'Comic Sans MS', sans-serif;
    `;
    
    certificate.innerHTML = `
        <div style="position: absolute; top: 10px; left: 15px; font-size: 1.8rem; opacity: 0.2;">✨🌙✨</div>
        <div style="position: absolute; bottom: 10px; right: 15px; font-size: 1.8rem; opacity: 0.2; transform: rotate(20deg);">⭐🌙⭐</div>
        
        <div style="font-size: 3.5rem; background: #ffeaa5; width: 90px; height: 90px; line-height: 90px; border-radius: 50%; margin: 0 auto 15px; border: 6px solid white; box-shadow: 0 8px 0 #dbb786;">
            🌙
        </div>
        
        <h1 style="color: #2c5e53; font-size: 2rem; margin: 5px 0; text-shadow: 3px 3px 0 #ffeec2; font-weight: 700;">
            RAMADAN HERO
        </h1>
        
        <h2 style="color: #b87e4a; font-size: 1.6rem; margin: 5px 0 20px; border-bottom: 3px dashed #ffcf7a; padding-bottom: 10px; display: inline-block; word-break: break-word; max-width: 100%;">
            ${name}
        </h2>
        
        <div style="background: #fff9e6; padding: 20px; border-radius: 40px; margin: 15px 0; border: 3px solid #ffcf7a;">
            <p style="font-size: 1.3rem; font-weight: bold; color: #5e3c1f; margin: 0 0 10px;">
                🌟RAMADAN CHAMPION🌟
            </p>
            <p style="font-size: 1.1rem; color: #6d495c; margin: 0;">
                Successfully completed the<br><strong>30-Day Ramadan Journey</strong>
            </p>
        </div>
        
        <div style="display: flex; gap: 15px; justify-content: center; margin: 20px 0; flex-wrap: wrap;">
            <div style="background: #ffdbeb; padding: 12px; border-radius: 50%; border: 4px solid white; box-shadow: 0 5px 0 #e68a9e;">
                <span style="font-size: 2rem;">🤲</span>
            </div>
            <div style="background: #d4f5d4; padding: 12px; border-radius: 50%; border: 4px solid white; box-shadow: 0 5px 0 #8fb36a;">
                <span style="font-size: 2rem;">📖</span>
            </div>
            <div style="background: #ffeaa5; padding: 12px; border-radius: 50%; border: 4px solid white; box-shadow: 0 5px 0 #dbb786;">
                <span style="font-size: 2rem;">⭐</span>
            </div>
            <div style="background: #ffb3c6; padding: 12px; border-radius: 50%; border: 4px solid white; box-shadow: 0 5px 0 #d48d8d;">
                <span style="font-size: 2rem;">🎮</span>
            </div>
        </div>
        
        <div style="font-family: 'Amiri', serif; margin: 20px 0; padding: 15px; background: #fff4e6; border-radius: 30px; border: 3px solid #ffe0b5;">
            <p style="font-size: 1.1rem; color: #5e3c1f; font-style: italic; margin: 0 0 5px;">
                "Indeed, with hardship comes ease."
            </p>
            <p style="font-size: 0.9rem; color: #6d495c; margin: 0;">
                Surah Ash-Sharh, 94:6
            </p>
        </div>
        
        <div style="margin-top: 15px; padding-top: 15px; border-top: 2px solid #ffcf7a;">
            <p style="font-size: 1rem; color: #6d495c; margin: 0 0 5px;">
                ✨ May Allah accept your fasting, duas, and good deeds ✨
            </p>
            <p style="font-size: 0.9rem; color: #8b5a2b; margin: 0;">
                Ramadan 1447 · ${todayDate}
            </p>
            <p style="font-size: 0.8rem; color: #6d495c; margin: 5px 0 0;">
                🌙 30 Days of Blessings 🌙
            </p>
        </div>
        
        <div style="display: flex; gap: 12px; margin-top: 20px;">
            <button id="cert-print-btn" style="flex: 2; background: #ffb3c6; border: none; border-bottom: 5px solid #d48d8d; padding: 12px 16px; border-radius: 50px; color: #4a3b4c; font-weight: bold; border: 3px solid white; cursor: pointer; font-size: 1rem;">
                🖨️ Print
            </button>
            <button id="cert-close-btn" style="flex: 1; background: #e0e0e0; border: none; border-bottom: 5px solid #a0a0a0; padding: 12px 16px; border-radius: 50px; color: #4a3b4c; font-weight: bold; border: 3px solid white; cursor: pointer; font-size: 1rem;">
                ✕ Close
            </button>
        </div>
    `;
    
    document.body.appendChild(certificate);
    
    // Add animation keyframes if they don't exist
    if (!document.querySelector('#cert-animation-styles')) {
        const style = document.createElement('style');
        style.id = 'cert-animation-styles';
        style.textContent = `
            @keyframes certFadeIn {
                from { opacity: 0; transform: translate(-50%, -60%); }
                to { opacity: 1; transform: translate(-50%, -50%); }
            }
            @keyframes certFadeOut {
                from { opacity: 1; transform: translate(-50%, -50%); }
                to { opacity: 0; transform: translate(-50%, -60%); }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Print button
    document.getElementById('cert-print-btn').addEventListener('click', function() {
        const printContent = certificate.cloneNode(true);
        const printButtons = printContent.querySelectorAll('button');
        printButtons.forEach(btn => btn.remove());
        
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Ramadan Certificate - ${name}</title>
                    <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400..700&display=swap" rel="stylesheet">
                    <style>
                        body { display: flex; justify-content: center; align-items: center; min-height: 100vh; padding: 20px; margin: 0; background: white; font-family: 'Fredoka', sans-serif; }
                        @media print { body { padding: 0; } }
                    </style>
                </head>
                <body>${printContent.outerHTML}</body>
            </html>
        `);
        printWindow.document.close();
        setTimeout(() => printWindow.print(), 500);
    });
    
    // Close button
    document.getElementById('cert-close-btn').addEventListener('click', function() {
        certificate.style.animation = 'certFadeOut 0.2s';
        setTimeout(() => certificate.remove(), 200);
    });
    
    // Click outside to close
    certificate.addEventListener('click', function(e) {
        if (e.target === certificate) {
            certificate.style.animation = 'certFadeOut 0.2s';
            setTimeout(() => certificate.remove(), 200);
        }
    });
};


// ===== SHARE FULL DAY ON WHATSAPP - SINGLE BUTTON =====
// ===== SHARE FULL DAY ON WHATSAPP - KIDS RAMADAN DUAS & ACTIVITIES =====
window.shareFullDayOnWhatsApp = function () {
    const day = ramadanState.currentDay;

    // Get date for the day
    const date = ramadanCalendar[day];
    const dateStr = date
        ? `${date.weekday}, ${date.gregorian} · ${date.hijriDay} Ramadan 1447`
        : `Day ${day} · Ramadan 1447`;

    // Get Duas for the day (array-based)
    const dayDuas = Array.isArray(duasData[day]) ? duasData[day] : [];

    // Build Dua text safely
    let duaText = '';
    if (dayDuas.length > 0) {
        duaText = dayDuas
            .map(item => {
                const title = item.title ? `• *${item.title}*\n` : '';
                return `${title}`;
            })
            .join('\n\n');
    } else {
        duaText = 'Our Lord, give us good in this world.';
    }

    // Get Learning
    const learningText = learningData[day] || 'Ramadan is a special month!';

    // Get Good Deed
    const deed = goodDeedsData[day] || 'Share your snack with someone';

    // Special day flags
    const isSpecial = date?.special ? `✨ ${date.special} ✨\n` : '';
    const isJummah = date?.isJummah ? `Jummah\n` : '';

    // WhatsApp message
    const message = `✨ *Ramadan Duas & Activities for Kids* ✨

━━━━━━━━━
*DAY ${day}*
━━━━━━━━━

${dateStr}
${isSpecial}${isJummah}

🤲 *Recite today*:
${duaText}
📘 *Did You Know*?
${learningText}

⭐ *Good deed*:
🎁 ${deed}

━━━━━━━━━
🌟 More duas & activities everyday:
${window.location.href.split('?')[0]}?day=${day}
━━━━━━━━━
`;

    // Encode & open WhatsApp
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
};



// ===== INITIALIZE APP =====
function initApp() {
    const stored = localStorage.getItem('ramadanJourney1446');
    if (stored) {
        try {
            const parsed = JSON.parse(stored);
            if (parsed.ramadanYear === 1447) {
                ramadanState = parsed;
            }
        } catch(e) {}
    }
    
    ramadanState.currentDay = getCurrentDayFromDate();
    ramadanState.lastVisit = new Date().toDateString();
    localStorage.setItem('ramadanJourney1446', JSON.stringify(ramadanState));
    
    setTheme(ramadanState.theme || 'girl');
    renderJourneyMap();
    updateSidebar();
    updateBadgeDisplay();
}

// ===== TEST FUNCTIONS =====
window.forceDay = function(day) {
    console.log(`🧪 TEST: Forcing day to ${day}`);
    ramadanState.currentDay = day;
    ramadanState.lastVisit = new Date().toDateString();
    localStorage.setItem('ramadanJourney1446', JSON.stringify(ramadanState));
    renderJourneyMap();
    updateSidebar();
};

window.completeCurrentDay = function() {
    const day = ramadanState.currentDay;
    completeDay(day);
    renderJourneyMap();
    updateSidebar();
    checkAndAwardBadges();
    alert(`✅ Day ${day} completed! Streak: ${ramadanState.streak}`);
};

window.simulateAllActivities = function() {
    document.querySelectorAll('.btn-candy').forEach(btn => {
        btn.click();
    });
    alert('🎮 All activities marked complete!');
};

// ===== EVENT LISTENERS =====
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, starting app...');
    loadAllData();
    
    const backBtn = document.getElementById('backToJourneyBtn');
    if (backBtn) {
        backBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log('🔄 Back button clicked');
            
            const journeyCandy = document.querySelector('.journey-candy');
            const dailyPanel = document.getElementById('dailyPanel');
            
            if (journeyCandy) journeyCandy.style.display = 'block';
            if (dailyPanel) dailyPanel.style.display = 'none';
            
            renderJourneyMap();
        });
    }
    
    const girlBtn = document.getElementById('girlBtn');
    const boyBtn = document.getElementById('boyBtn');
    
    if (girlBtn) girlBtn.addEventListener('click', () => setTheme('girl'));
    if (boyBtn) boyBtn.addEventListener('click', () => setTheme('boy'));
    
    setInterval(autoAdvanceDay, 3600000);
});