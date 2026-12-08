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

    input.classList.remove(
      'is-error', 'is-success'
    );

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

    const name = nameInput?.value.trim() || '';
    const email = emailInput?.value.trim() || '';

    // 0. Удаляем старые сообщения и сбрасываем подсветку
    document.querySelector('.name-error')?.remove();
    document.querySelector('.email-error')?.remove();
    document.querySelector('.success-msg')?.remove();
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
    successMsg.className = 'success-msg mt-4 p-3 bg-green-100 text-green-800 rounded-lg dark:bg-green-900/20 dark:text-green-300';
    successMsg.textContent = `Спасибо, ${name}! Мы получили вашу заявку.`;
    form.after(successMsg);

    console.log('Отправлено из формы:', { name, email, timestamp: new Date() });
  });

  const cards = document.querySelectorAll('.company-card');
  console.log('Всего услуг:', cards.length);

  const isDark = document.documentElement.classList.contains('dark');
  console.log('Тёмная тема активна:', isDark);
});


const themeToggle = document.getElementById('theme-toggle');
const moon = '🌙';
const sun = '☀️';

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

// --- Данные услуг ---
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

// --- Функция: создаёт ОДНУ карточку из объекта ---
const createCard = (service) => {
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
      <button type="button" class="card__more mt-2 ${big ? 'mt-auto pt-4 border-t border-white/20' : ''} text-${color}-600 font-medium group-hover:text-${color}-400 transition-colors cursor-pointer" data-index="${services.indexOf(service)}">→ Подробнее</button>
    </div>
  `;

  return el;
};

// --- Рендер: цикл из прошлой темы + функция из этой ---
const servicesContainer = document.getElementById('services-container');

for (const service of services) {
  servicesContainer.appendChild(createCard(service));
}

// --- Модальное окно: создаём один раз, прячем классом hidden ---
const modal = document.createElement('div');
modal.className = 'modal fixed inset-0 z-50 bg-black/50 hidden items-center justify-center p-4';
modal.innerHTML = `
  <div class="modal-box bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full shadow-2xl">
    <h3 class="modal-title text-2xl font-bold mb-3"></h3>
    <p class="modal-desc text-gray-700 dark:text-gray-300 leading-relaxed mb-6"></p>
    <button type="button" class="modal-close bg-violet-600 hover:bg-violet-700 text-white font-semibold py-2 px-5 rounded-lg transition-colors">Закрыть</button>
  </div>
`;
document.body.append(modal);

// --- Открытие: ловим клики на всём контейнере карточек ---
servicesContainer.addEventListener('click', (e) => {
  const btn = e.target.closest('.card__more');
  if (!btn) return; // кликнули не по кнопке — выходим

  const service = services[Number(btn.dataset.index)];
  modal.querySelector('.modal-title').textContent = service.title;
  modal.querySelector('.modal-desc').textContent = service.description;

  modal.classList.remove('hidden');
  modal.classList.add('flex');
});

// --- Закрытие: крестик, фон, Esc ---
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