// ==== Элементы DOM ====
const textContainer = document.getElementById('text-container');
const userInput = document.getElementById('user-input');
const restartBtn = document.getElementById('restart-btn');
const timerDisplay = document.getElementById('timer');
const speedDisplay = document.getElementById('speed');
const bestScoreDisplay = document.getElementById('best-score');

// ==== Состояние ====
let targetText = '';
let startTime = null;
let timerInterval = null;
let isStarted = false;

// ==== 1. LocalStorage (Рекорд) ====
const loadBestScore = () => {
    const saved = localStorage.getItem('typingBestScore');
    if (saved) bestScoreDisplay.textContent = saved;
};
loadBestScore();

// ==== 2. Асинхронность (Fetch текста) ====
const fetchText = async () => {
    try {
        const response = await fetch('https://fish-text.ru/get?format=json&number=3&type=sentence');
        const data = await response.json();

        const words = data.text.split(' ');
        const limitedText = words.slice(0, 20).join(' ');

        return limitedText;

    } catch (error) {
        console.warn('Сервер недоступен, используем запасной текст');
        return "Программирование — это искусство создавать сложные вещи простыми словами. Практика делает мастера.";
    }
};

// ==== 3. Инициализация игры ====
const initGame = async () => {
    clearInterval(timerInterval);
    isStarted = false;
    startTime = null;
    timerDisplay.textContent = '0';
    speedDisplay.textContent = '0';
    userInput.value = '';
    userInput.disabled = true;
    textContainer.innerHTML = '<span class="text-muted">Загрузка...</span>';

    targetText = await fetchText();

    renderText('');
    userInput.disabled = false;
    userInput.focus();
};

// Отрисовка текста с подсветкой
const renderText = (typedText) => {
    textContainer.innerHTML = '';
    targetText.split('').forEach((char, index) => {
        const span = document.createElement('span');
        span.textContent = char;

        if (index < typedText.length) {
            if (typedText[index] === char) {
                span.className = 'correct';
            } else {
                span.className = 'incorrect';
            }
        } else if (index === typedText.length) {
            span.className = 'current';
        }

        textContainer.appendChild(span);
    });
};

// ==== 4. Логика ввода (Events) ====
userInput.addEventListener('input', (event) => {
    const typedText = event.target.value;

    // Запуск таймера
    if (!isStarted && typedText.length > 0) {
        isStarted = true;
        startTime = Date.now();
        timerInterval = setInterval(() => {
            const timePassed = Math.floor((Date.now() - startTime) / 1000);
            timerDisplay.textContent = timePassed;

            const words = typedText.trim().split(/\s+/).length;
            const minutes = timePassed / 60;
            if (minutes > 0) {
                speedDisplay.textContent = Math.round(words / minutes);
            }
        }, 1000);
    }

    // Обновляем подсветку
    renderText(typedText);

    // Проверка на завершение
    if (typedText === targetText) {
        clearInterval(timerInterval);
        userInput.disabled = true;

        const timePassed = Math.floor((Date.now() - startTime) / 1000);
        const words = targetText.trim().split(/\s+/).length;
        const finalSpeed = Math.round(words / (timePassed / 60));

        speedDisplay.textContent = finalSpeed;

        // Сохраняем рекорд
        const bestScore = Number(localStorage.getItem('typingBestScore') || 0);
        if (finalSpeed > bestScore) {
            localStorage.setItem('typingBestScore', finalSpeed);
            bestScoreDisplay.textContent = finalSpeed;
            alert(`Новый рекорд! ${finalSpeed} слов/мин!`);
        } else {
            alert(`Готово! Твоя скорость: ${finalSpeed} слов/мин.`);
        }
    }
});

// Кнопка перезапуска
restartBtn.addEventListener('click', initGame);

// Запуск при загрузке
initGame();