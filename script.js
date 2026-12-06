// 1. Состояние приложения
let tasks = [];

// DOM-элементы
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');

// 2. Функции для работы с LocalStorage
const saveTasks = () => {
    localStorage.setItem('myTasks', JSON.stringify(tasks));
};

const loadTasks = () => {
    const saved = localStorage.getItem('myTasks');
    if (saved) {
        tasks = JSON.parse(saved);
    }
};

// 3. Функция отрисовки (взаимодействие с DOM)
const renderTasks = () => {
    taskList.innerHTML = ''; // Очищаем список перед отрисовкой

    tasks.forEach((task, index) => {
        const li = document.createElement('li');
        li.className = 'list-group-item d-flex justify-content-between align-items-center';

        // Чекбокс для выполнения (Событие change)
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'form-check-input me-2';
        checkbox.checked = task.completed;
        checkbox.addEventListener('change', () => toggleTask(index));

        // Текст задачи
        const span = document.createElement('span');
        span.textContent = task.text;
        if (task.completed) {
            span.style.textDecoration = 'line-through';
        }

        // Контейнер для текста и чекбокса
        const leftDiv = document.createElement('div');
        leftDiv.className = 'd-flex align-items-center';
        leftDiv.appendChild(checkbox);
        leftDiv.appendChild(span);

        // Кнопка удаления (Событие click)
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn btn-danger btn-sm';
        deleteBtn.textContent = 'Удалить';
        deleteBtn.addEventListener('click', () => deleteTask(index));

        li.appendChild(leftDiv);
        li.appendChild(deleteBtn);
        taskList.appendChild(li);
    });
};

// 4. Обработчики событий
const addTask = (event) => {
    event.preventDefault(); // Отменяем перезагрузку страницы
    const text = taskInput.value.trim();
    if (text) {
        tasks.push({ text: text, completed: false });
        taskInput.value = '';
        saveTasks();
        renderTasks();
    }
};

const deleteTask = (index) => {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
};

const toggleTask = (index) => {
    tasks[index].completed = !tasks[index].completed;
    saveTasks();
    renderTasks();
};

// 5. Асинхронность (fetch)
const fetchInitialTask = async () => {
    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/todos/1');
        const data = await response.json();

        tasks.push({ text: `Задача с сервера: ${data.title}`, completed: false });
    } catch (error) {
        console.log('Сервер не ответил, включаем локальный режим');
        // Если fetch упал (из-за CORS или нет интернета), добавляем задачу вручную
        tasks.push({ text: "Задача с сервера (локальный режим)", completed: false });
    } finally {
        // Этот блок выполнится В ЛЮБОМ СЛУЧАЕ (и если успех, и если ошибка)
        saveTasks();
        renderTasks();
    }
};

// Инициализация при загрузке
taskForm.addEventListener('submit', addTask);
loadTasks();
renderTasks();
// Если задач нет (первый запуск), подгружаем с сервера
if (tasks.length === 0) {
    fetchInitialTask();
}