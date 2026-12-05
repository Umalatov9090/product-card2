/// Ключ для хранения данных в localStorage
const STORAGE_KEY = 'users';
/// Путь к файлу с данными
const JSON_PATH = './users.json';

/// Получаем элементы страницы
const statusText = document.getElementById('statusText');
const cardsContainer = document.getElementById('cardsContainer');
const getAllBtn = document.getElementById('getAllBtn');
const deleteAllBtn = document.getElementById('deleteAllBtn');

/// Вспомогательная функция задержки
function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve();
    }, ms);
  });
}

/// Вывод статусов на страницу
function setStatus(text, type = '') {
  statusText.textContent = text;
  statusText.className = 'message';
  if (type) {
    statusText.classList.add(type);
  }
}

/// Получение данных из localStorage
function getStoredUsers() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    const users = JSON.parse(raw);
    if (!Array.isArray(users)) {
      throw new Error('Ожидался массив пользователей');
    }

    return users;
  } catch (error) {
    console.error('Некорректные данные в localStorage:', error);
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

/// Сохранение данных в localStorage
function saveStoredUsers(users) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

/// Отрисовка карточек пользователей
function renderCards(users) {
  cardsContainer.innerHTML = '';

  /// Проверка на пустой массив
  if (!users || users.length === 0) {
    setStatus('Список карточек пуст', 'info');
    return;
  }

  /// Перебираем массив и создаем карточки
  users.forEach((user) => {
    const card = document.createElement('div');
    card.className = 'card';

    const details = document.createElement('div');
    const heading = document.createElement('h3');
    heading.textContent = `${user.name} ${user.surname}`;
    details.appendChild(heading);

    const addDetail = (label, value) => {
      const paragraph = document.createElement('p');
      const boldLabel = document.createElement('b');
      boldLabel.textContent = `${label}:`;
      paragraph.appendChild(boldLabel);
      paragraph.append(` ${value}`);
      details.appendChild(paragraph);
    };

    addDetail('ID', user.id);
    addDetail('Возраст', user.age);
    addDetail('Email', user.email);
    if (user.city) {
      addDetail('Город', user.city);
    }

    const deleteButton = document.createElement('button');
    deleteButton.className = 'btn-delete-card';
    deleteButton.dataset.id = user.id;
    deleteButton.textContent = 'Удалить карточку';

    card.appendChild(details);
    card.appendChild(deleteButton);
    cardsContainer.appendChild(card);
  });
}

/// Отдельная функция запроса данных
async function fetchUsers() {
  const response = await fetch(JSON_PATH);

  /// Проверка на успешность запроса
  if (!response.ok) {
    throw new Error(`Ошибка HTTP: ${response.status}`);
  }

  const data = await response.json();

  /// Проверка структуры данных
  if (Array.isArray(data)) {
    return data;
  }

  if (!data.users || !Array.isArray(data.users)) {
    throw new Error('Некорректная структура JSON');
  }

  return data.users;
}

/// Загрузка данных с сервера
async function loadUsersFromJson() {
  setStatus('Данные загружаются');
  cardsContainer.innerHTML = '';

  try {
    /// Симуляция долгой загрузки
    await delay(2000);

    /// Вызываем функцию fetchUsers
    const users = await fetchUsers();

    saveStoredUsers(users);
    setStatus('');
    renderCards(users);
  } catch (error) {
    console.error(error);
    setStatus('Ошибка при загрузке данных', 'error');
  }
}

/// Удаление конкретной карточки через filter
function deleteSingleUser(id) {
  const currentUsers = getStoredUsers() || [];
  const filteredUsers = currentUsers.filter((user) => user.id !== id);

  saveStoredUsers(filteredUsers);
  setStatus('');
  renderCards(filteredUsers);
}

/// Удаление всех карточек
function deleteAllUsers() {
  const currentUsers = getStoredUsers() || [];

  /// Проверяем есть ли что удалять
  if (currentUsers.length === 0) {
    setStatus('Карточки уже удалены', 'info');
    return;
  }

  saveStoredUsers([]);
  renderCards([]);
}

/// Кнопка получить все карточки
async function handleGetAllCards() {
  try {
    /// Получаем исходный список пользователей
    const allUsers = await fetchUsers();
    const storedUsers = getStoredUsers() || [];
    const storedIds = storedUsers.map((user) => user.id);
    const allCardsDisplayed =
      allUsers.length === storedUsers.length &&
      allUsers.every((user) => storedIds.includes(user.id));

    /// Проверяем, все ли пользователи уже получены
    if (allCardsDisplayed && cardsContainer.children.length === allUsers.length) {
      setStatus('У вас уже отображены все пользователи', 'info');
      return;
    }

    /// Восстанавливаем полный список в хранилище и на экране
    saveStoredUsers(allUsers);
    setStatus('');
    renderCards(allUsers);
  } catch (error) {
    console.error(error);
    setStatus('Ошибка при получении данных', 'error');
  }
}

/// Слушатели событий
cardsContainer.addEventListener('click', (event) => {
  if (event.target.classList.contains('btn-delete-card')) {
    const id = Number(event.target.dataset.id);
    deleteSingleUser(id);
  }
});

deleteAllBtn.addEventListener('click', deleteAllUsers);
getAllBtn.addEventListener('click', handleGetAllCards);

/// Запуск при открытии страницы
function init() {
  const storedUsers = getStoredUsers();

  /// Если в localStorage ничего нет, делаем запрос
  if (storedUsers === null) {
    loadUsersFromJson();
  } else {
    /// Если данные есть, отрисовываем без запроса
    renderCards(storedUsers);
  }
}

/// Вызов инициализации
init();