document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('form.contact-form');

  if (!form) {
    console.error('Форма не найдена. Проверь класс в HTML.');
    return;
  }

  // Элементы полей — ищем один раз, наверху
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');

  // Подсветка поля: 'error' — красный, 'success' — зелёный, null — нейтральный
  function setFieldState(input, state) {
    if (!input) return;

    input.classList.remove('is-error', 'is-success');

    if (state === 'error') {
      input.classList.add('is-error');
    } else if (state === 'success') {
      input.classList.add('is-success');
    }
  }

  // Вспомогательная функция для ошибок
  function showError(input, message, className) {
    const old = document.querySelector(`.${className}`);
    if (old) old.remove();

    const errorMsg = document.createElement('div');
    errorMsg.className = `${className} mt-2 text-red-600 text-sm font-medium dark:text-red-400`;
    errorMsg.textContent = message;
    input?.after(errorMsg);
    input?.focus();
  }

  // Живая подсветка — у CSS (:valid/:invalid), снимаем итоговые классы JS при вводе
  nameInput?.addEventListener('input', () => {
    setFieldState(nameInput, null);
  });
  emailInput?.addEventListener('input', () => {
    setFieldState(emailInput, null);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = formatName(nameInput?.value ?? '');
    const email = emailInput?.value.trim() || '';

    // 0. Удаляем старые сообщения и сбрасываем подсветку
    document.querySelector('.name-error')?.remove();
    document.querySelector('.email-error')?.remove();
    document.querySelector('.success-row')?.remove();
    setFieldState(nameInput, null);
    setFieldState(emailInput, null);

    // 1. Проверка имени
    if (!name) {
      setFieldState(nameInput, 'error');
      showError(nameInput, '⚠️ Имя обязательно для заполнения!', 'name-error');
      return;
    }

    if (name.toLowerCase().includes('гость')) {
      setFieldState(nameInput, 'error');
      showError(nameInput, '⚠️ Пожалуйста, укажите настоящее имя.', 'name-error');
      return;
    }

    if (name.length < 2) {
      setFieldState(nameInput, 'error');
      showError(nameInput, '⚠️ Имя слишком короткое (минимум 2 символа).', 'name-error');
      return;
    }

    // Имя прошло все проверки
    setFieldState(nameInput, 'success');

    // 2. Проверка email
    if (!email.includes('@') || !email.includes('.')) {
      setFieldState(emailInput, 'error');
      showError(emailInput, '⚠️ Укажите корректный email (с @ и точкой).', 'email-error');
      return;
    }

    // Email тоже прошёл
    setFieldState(emailInput, 'success');

    // Сообщение об успехе
    const successMsg = document.createElement('div');
    successMsg.className = 'success-msg text-green-800 font-medium dark:text-green-300';
    successMsg.textContent = `Спасибо, ${name}! Мы получили вашу заявку.`;

    // Аватарка-инициал: первая буква имени в круге
    const avatar = document.createElement('div');
    avatar.className = 'success-avatar w-9 h-9 shrink-0 rounded-full bg-violet-600 text-white flex items-center justify-center font-bold text-lg';
    avatar.textContent = name.at(0).toUpperCase();

    // Плашка и сообщение в общем контейнере
    const successRow = document.createElement('div');
    successRow.className = 'success-row mt-4 p-3 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center gap-3';
    successRow.append(avatar, successMsg);

    form.after(successRow);

    console.log('Отправлено из формы:', { name, email, timestamp: new Date() });
  });


  const cards = document.querySelectorAll('.company-card');
  console.log('Всего услуг:', cards.length);

  const isDark = document.documentElement.classList.contains('dark');
  console.log('Тёмная тема активна:', isDark);
});

// ============================================================
// Переключатель темы
// ============================================================
const themeToggle = document.getElementById('theme-toggle');

function applyTheme(isDark) {
  document.documentElement.classList.toggle('dark', isDark);
  themeToggle.textContent = isDark ? '☀️' : '🌙';
}

// Читаем сохранённую тему; если нет — берём предпочтение системы
const savedTheme = localStorage.getItem('theme');
let isDark = savedTheme
  ? savedTheme === 'dark'
  : window.matchMedia('(prefers-color-scheme: dark)').matches;

applyTheme(isDark);

themeToggle.addEventListener('click', () => {
  isDark = !isDark;
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
  applyTheme(isDark);
});

// ============================================================
// Данные услуг
// ============================================================
const services = [
  {
    title: 'Комплексная разработка',
    description: 'От идеи до релиза: проектирование, фронтенд, бэкенд, деплой и сопровождение. Полный цикл разработки под ключ.',
    color: 'violet',
    big: true
  },
  {
    title: 'UX/UI проектирование',
    description: 'Делаем интерфейсы удобными и эффективными. Прорабатываем пользовательские сценарии.',
    color: 'emerald'
  },
  {
    title: 'Фронтенд-инжиниринг',
    description: 'Семантичная вёрстка, модульные стили на SCSS и адаптивность. Чистый код.',
    color: 'amber'
  },
  {
    title: 'Администрирование и поддержка',
    description: 'Серверы, мониторинг, обновления и устранение инцидентов. Стабильность работы.',
    color: 'red'
  },
  {
    title: 'ИИ и ML-интеграции',
    description: 'Подключение ИИ-сервисов, внедрение ML-моделей и работа с API. Умные решения.',
    color: 'cyan'
  }
];

// ============================================================
// Рендер каталога
// ============================================================

// Функция: создаёт ОДНУ карточку из объекта.
// Индекс приходит параметром от forEach — без indexOf
const createCard = (service, index) => {
  // Параметры по умолчанию: если цвет не указан — violet, если big не указан — false
  const color = service.color || 'violet';
  const big = service.big || false;

  const el = document.createElement('article');
  el.className = `card group bg-white/5 rounded-xl shadow-lg dark:shadow-none transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:border-${color}-500`;

  if (big) {
    el.classList.add('card-big', 'area-big', 'col-span-2', 'row-span-2');
  }

  el.innerHTML = `
    <div class="p-4 h-full flex flex-col ${big ? 'justify-center' : 'justify-between'}">
      <div>
        <h3 class="${big ? 'text-2xl mb-3' : 'text-xl mb-2'} font-bold group-hover:text-${color}-600 transition-colors">${service.title}</h3>
        <p class="text-sm leading-relaxed">${service.description}</p>
      </div>
      <button type="button" class="card__more mt-2 ${big ? 'mt-auto pt-4 border-t border-white/20' : ''} text-${color}-600 font-medium group-hover:text-${color}-400 transition-colors cursor-pointer" data-index="${index}">→ Подробнее</button>
    </div>
  `;

  return el;
};

// forEach передаёт и элемент, и его индекс
const servicesContainer = document.getElementById('services-container');
const searchInput = document.getElementById('service-search');

// Рендерит список услуг: сначала чистит контейнер, потом наполняет
function renderServices(list) {
  servicesContainer.innerHTML = ''; // стираем старые карточки

  list.forEach((service) => {
    // индекс берём из НАСТОЯЩЕГО массива services — он важен для счётчика
    const index = services.indexOf(service);
    servicesContainer.appendChild(createCard(service, index));
  });
}

// Первый показ — все услуги
renderServices(services);

// Живой поиск: на каждый символ перерисовываем каталог
searchInput.addEventListener('input', () => {
  const query = searchInput.value.trim().toLowerCase();

  const filtered = services.filter(service =>
    service.title.toLowerCase().includes(query)
  );

  renderServices(filtered);
});

// ============================================================
// Модальное окно: создаём один раз, прячем классом hidden
// ============================================================
const modal = document.createElement('div');
modal.className = 'modal fixed inset-0 z-50 bg-black/50 hidden items-center justify-center p-4';
modal.innerHTML = `
  <div class="modal-box bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full shadow-2xl">
    <h3 class="modal-title text-2xl font-bold mb-3"></h3>
    <p class="modal-desc text-gray-700 dark:text-gray-300 leading-relaxed mb-4"></p>
    <p class="modal-views text-sm text-gray-500 dark:text-gray-400 mb-6"></p>
    <button type="button" class="modal-close bg-violet-600 hover:bg-violet-700 text-white font-semibold py-2 px-5 rounded-lg transition-colors">Закрыть</button>
  </div>
`;
document.body.append(modal);

// ============================================================
// Замыкания: счётчики просмотров с сохранением в localStorage
// ============================================================

// Каждый вызов createCounter создаёт новое замыкание
// со своей личной переменной count, недоступной снаружи.
// При создании читаем сохранённое значение из хранилища —
// это происходит один раз, на каждый клик не тратимся
function createCounter(key) {
  let count = Number(localStorage.getItem(key)) || 0;

  return function () {
    count++;
    localStorage.setItem(key, count);
    return count;
  };
}

// Каждая услуга — свой ключ: 'service-views-0', 'service-views-1'...
// let, а не const: сброс статистики пересоздаёт массив
let viewCounters = services.map((service, index) =>
  createCounter(`service-views-${index}`)
);

// Сброс статистики: чистим хранилище и пересоздаём счётчики с нуля
function resetViewStats() {
  services.forEach((service, index) => {
    localStorage.removeItem(`service-views-${index}`);
  });

  viewCounters = services.map((service, index) =>
    createCounter(`service-views-${index}`)
  );
}

// ============================================================
// Открытие и закрытие модалки
// ============================================================

// Единственная точка открытия: счётчик + наполнение + показ
function openService(index) {
  const service = services[index];

  // Счётчик — замыкание: count живёт внутри него
  const opened = viewCounters[index]();

  const message = `Услугу «${service.title}» открывали ${opened} ${getViewWord(opened)}`;
  
  console.log(message);

  modal.querySelector('.modal-title').textContent = service.title;
  modal.querySelector('.modal-desc').textContent = service.description;
  modal.querySelector('.modal-views').textContent = message;

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

// «  иван  петров  » → «Иван Петров»
function formatName(raw) {
  const words = raw
    .trim()                      // убрать пробелы по краям
    .split(' ')                  // разрезать на слова
    .filter(word => word !== '') // выкинуть пустые куски (от двойных пробелов)
    .map(word => word[0].toUpperCase() + word.slice(1)); // Первая — большая

  return words.join(' ');        // склеить обратно
}

// Выбирает правильное слово: «раз» или «раза»
function getViewWord(n) {
  const last = n % 10;         // последняя цифра
  const lastTwo = n % 100;     // две последние цифры

  // 11, 12, 13, 14 — исключения, всегда «раз»
  if (lastTwo >= 11 && lastTwo <= 14) return 'раз';

  if (last === 1) return 'раз';
  if (last >= 2 && last <= 4) return 'раза';
  return 'раз';
}

// Делегирование: ловим клики на всём контейнере карточек
servicesContainer.addEventListener('click', (e) => {
  const btn = e.target.closest('.card__more');
  if (!btn) return; // кликнули не по кнопке — выходим

  openService(Number(btn.dataset.index));
});

// Закрытие: крестик, фон, Esc
const closeModal = () => {
  modal.classList.add('hidden');
  modal.classList.remove('flex');
};

modal.querySelector('.modal-close').addEventListener('click', closeModal);

modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal(); // клик по тёмному фону, не по окну
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});