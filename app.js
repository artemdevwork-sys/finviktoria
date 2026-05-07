const STORAGE_KEY = "finvictoria.transactions";
const GOAL_STORAGE_KEY = "finvictoria.goals";
const PROFILE_STORAGE_KEY = "finvictoria.profile";
const THEME_STORAGE_KEY = "finvictoria.theme";

const budgetLimits = [
  { name: "Житло", limit: 7000, tone: "ink" },
  { name: "Харчування", limit: 4500, tone: "amber" },
  { name: "Транспорт", limit: 1400, tone: "teal" },
  { name: "Освіта", limit: 2200, tone: "ink" },
  { name: "Дозвілля", limit: 1800, tone: "coral" },
  { name: "Здоров'я", limit: 1600, tone: "teal" },
];

const monthlyBase = [
  { month: "Січ", income: 11800, expenses: 9300 },
  { month: "Лют", income: 12400, expenses: 10150 },
  { month: "Бер", income: 13200, expenses: 10860 },
  { month: "Кві", income: 12750, expenses: 11020 },
  { month: "Тра", income: 0, expenses: 0 },
];

const demoTransactions = [
  {
    id: "t-1",
    type: "income",
    title: "Стипендія",
    category: "Доходи",
    amount: 4200,
    date: "2026-05-03",
    note: "Щомісячне нарахування на банківську картку.",
  },
  {
    id: "t-2",
    type: "income",
    title: "Фриланс-проєкт",
    category: "Доходи",
    amount: 7800,
    date: "2026-05-01",
    note: "Розробка дизайну та верстки лендингу.",
  },
  {
    id: "t-3",
    type: "expense",
    title: "Оренда квартири",
    category: "Житло",
    amount: 6500,
    date: "2026-05-02",
    note: "Обов'язковий щомісячний платіж.",
  },
  {
    id: "t-4",
    type: "expense",
    title: "Продукти",
    category: "Харчування",
    amount: 1450,
    date: "2026-05-04",
    note: "Покупки на тиждень у супермаркеті.",
  },
  {
    id: "t-5",
    type: "expense",
    title: "Транспортна картка",
    category: "Транспорт",
    amount: 420,
    date: "2026-05-05",
    note: "Поповнення балансу для поїздок до університету.",
  },
  {
    id: "t-6",
    type: "expense",
    title: "Курс англійської",
    category: "Освіта",
    amount: 1800,
    date: "2026-05-06",
    note: "Щомісячна оплата онлайн-курсу.",
  },
  {
    id: "t-7",
    type: "expense",
    title: "Кіно та кав'ярня",
    category: "Дозвілля",
    amount: 540,
    date: "2026-05-06",
    note: "Вечірній відпочинок з друзями.",
  },
];

const demoGoals = [
  {
    id: "g-1",
    title: "Резервний фонд",
    saved: 12000,
    target: 30000,
    deadline: "Вересень 2026",
    tone: "ink",
  },
  {
    id: "g-2",
    title: "Новий ноутбук",
    saved: 18500,
    target: 32000,
    deadline: "Грудень 2026",
    tone: "coral",
  },
  {
    id: "g-3",
    title: "Подорож до Карпат",
    saved: 4200,
    target: 9000,
    deadline: "Серпень 2026",
    tone: "teal",
  },
];

let transactions = loadTransactions();
let goals = loadGoals();
let profile = loadProfile();
let activeFilter = "all";
let searchQuery = "";
let editingTransactionId = null;

const pageShell = document.querySelector(".page-shell");
const summaryGrid = document.querySelector("#summaryGrid");
const chartBars = document.querySelector("#chartBars");
const transactionsList = document.querySelector("#transactionsList");
const budgetList = document.querySelector("#budgetList");
const goalsList = document.querySelector("#goalsList");
const insightsList = document.querySelector("#insightsList");
const transactionForm = document.querySelector("#transactionForm");
const goalForm = document.querySelector("#goalForm");
const filterButtons = document.querySelectorAll(".filter-button");
const searchInput = document.querySelector("#searchInput");
const exportButton = document.querySelector("#exportButton");
const importButton = document.querySelector("#importButton");
const importFile = document.querySelector("#importFile");
const statusBox = document.querySelector("#statusBox");

injectTopControls();
applyTheme(loadTheme());
setDefaultFormDate();
bindEvents();
renderApp();

function injectTopControls() {
  const controls = document.createElement("div");
  controls.className = "top-controls";
  controls.innerHTML = `
    <button class="theme-toggle" id="themeToggle" type="button">Темна тема</button>
    <button class="theme-toggle" id="authToggle" type="button">Увійти / Зареєструватися</button>
  `;

  const authModal = document.createElement("div");
  authModal.className = "auth-modal hidden";
  authModal.id = "authModal";
  authModal.innerHTML = `
    <div class="auth-dialog">
      <div class="section-heading auth-heading">
        <div>
          <p class="eyebrow">Профіль користувача</p>
          <h2 id="authTitle">Увійти або зареєструватися</h2>
        </div>
        <button class="modal-close" id="closeAuthModal" type="button">Закрити</button>
      </div>
      <form id="authForm" class="auth-form">
        <label>
          Ім'я користувача
          <input name="name" type="text" placeholder="Вікторія" />
        </label>
        <label>
          Email
          <input name="email" type="email" placeholder="name@example.com" required />
        </label>
        <label>
          Пароль
          <input name="password" type="password" placeholder="Мінімум 6 символів" required />
        </label>
        <div class="auth-actions">
          <button class="primary-button" id="loginButton" type="submit">Увійти</button>
          <button class="ghost-inline" id="logoutButton" type="button">Вийти</button>
        </div>
      </form>
      <div class="status-box compact" id="profileBox"></div>
    </div>
  `;

  pageShell.prepend(controls);
  document.body.appendChild(authModal);
}

function bindEvents() {
  transactionForm.addEventListener("submit", handleTransactionSubmit);
  goalForm.addEventListener("submit", handleGoalSubmit);
  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value.trim().toLowerCase();
    renderTransactions();
  });
  exportButton.addEventListener("click", handleExport);
  importButton.addEventListener("click", () => importFile.click());
  importFile.addEventListener("change", handleImport);

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      filterButtons.forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      renderTransactions();
    });
  });

  transactionsList.addEventListener("click", handleTransactionListClick);
  goalsList.addEventListener("click", handleGoalListClick);

  document.querySelector("#themeToggle").addEventListener("click", toggleTheme);
  document.querySelector("#authToggle").addEventListener("click", openAuthModal);
  document.querySelector("#closeAuthModal").addEventListener("click", closeAuthModal);
  document.querySelector("#logoutButton").addEventListener("click", handleLogout);
  document.querySelector("#authForm").addEventListener("submit", handleAuthSubmit);
  document.querySelector("#authModal").addEventListener("click", (event) => {
    if (event.target.id === "authModal") {
      closeAuthModal();
    }
  });
}

function handleTransactionSubmit(event) {
  event.preventDefault();

  const formData = new FormData(transactionForm);
  const type = String(formData.get("type"));
  const title = String(formData.get("title")).trim();
  const category = String(formData.get("category")).trim();
  const amount = Number(formData.get("amount"));
  const date = String(formData.get("date"));
  const note = String(formData.get("note")).trim();

  if (!title || !category || !amount || !date) {
    showStatus("Заповни всі обов'язкові поля операції.");
    return;
  }

  if (editingTransactionId) {
    transactions = transactions.map((item) =>
      item.id === editingTransactionId
        ? {
            ...item,
            type,
            title,
            category: type === "income" ? "Доходи" : category,
            amount,
            date,
            note,
          }
        : item,
    );
    editingTransactionId = null;
    updateTransactionSubmitState();
    showStatus("Операцію успішно оновлено.");
  } else {
    transactions.unshift({
      id: crypto.randomUUID(),
      type,
      title,
      category: type === "income" ? "Доходи" : category,
      amount,
      date,
      note,
    });
    allocateSavings(amount, type);
    showStatus("Нову фінансову операцію успішно додано.");
  }

  persistState();
  transactionForm.reset();
  setDefaultFormDate();
  renderApp();
}

function handleGoalSubmit(event) {
  event.preventDefault();

  const formData = new FormData(goalForm);
  const title = String(formData.get("title")).trim();
  const target = Number(formData.get("target"));
  const saved = Number(formData.get("saved"));
  const deadline = String(formData.get("deadline")).trim();
  const tones = ["ink", "coral", "teal", "amber"];

  if (!title || !target || saved < 0 || !deadline) {
    showStatus("Заповни всі поля для фінансової цілі.");
    return;
  }

  goals.unshift({
    id: crypto.randomUUID(),
    title,
    target,
    saved,
    deadline,
    tone: tones[goals.length % tones.length],
  });

  persistState();
  goalForm.reset();
  showStatus("Нову фінансову ціль додано.");
  renderApp();
}

function handleTransactionListClick(event) {
  const target = event.target;

  if (!(target instanceof HTMLElement)) {
    return;
  }

  if (target.matches("[data-delete-id]")) {
    const { deleteId } = target.dataset;
    transactions = transactions.filter((item) => item.id !== deleteId);
    persistState();
    showStatus("Операцію видалено.");
    if (editingTransactionId === deleteId) {
      resetTransactionForm();
    }
    renderApp();
    return;
  }

  if (target.matches("[data-edit-id]")) {
    startEditingTransaction(target.dataset.editId);
  }
}

function handleGoalListClick(event) {
  const target = event.target;

  if (!(target instanceof HTMLElement)) {
    return;
  }

  if (target.matches("[data-delete-goal-id]")) {
    const { deleteGoalId } = target.dataset;
    goals = goals.filter((item) => item.id !== deleteGoalId);
    persistState();
    showStatus("Фінансову ціль видалено.");
    renderApp();
  }
}

function handleAuthSubmit(event) {
  event.preventDefault();

  const authForm = event.currentTarget;
  const formData = new FormData(authForm);
  const name = String(formData.get("name")).trim() || "Користувач";
  const email = String(formData.get("email")).trim().toLowerCase();
  const password = String(formData.get("password")).trim();

  if (!email || password.length < 6) {
    showProfileStatus("Вкажи коректний email і пароль не коротший за 6 символів.");
    return;
  }

  profile = { name, email, password };
  localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  showProfileStatus(`Вхід виконано. Активний користувач: ${profile.name}.`);
  showStatus(`Профіль ${profile.name} активовано.`);
  updateProfileUi();
  closeAuthModal();
}

function handleLogout() {
  localStorage.removeItem(PROFILE_STORAGE_KEY);
  profile = null;
  showProfileStatus("Користувача виведено із системи.");
  showStatus("Сеанс завершено.");
  updateProfileUi();
}

function handleExport() {
  const payload = {
    exportedAt: new Date().toISOString(),
    profile: profile ? { name: profile.name, email: profile.email } : null,
    transactions,
    goals,
    theme: loadTheme(),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "finvictoria-data.json";
  link.click();
  URL.revokeObjectURL(url);
  showStatus("Дані експортовано у файл finvictoria-data.json.");
}

function handleImport(event) {
  const [file] = event.target.files || [];

  if (!file) {
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      transactions = Array.isArray(parsed.transactions) ? parsed.transactions : demoTransactions;
      goals = Array.isArray(parsed.goals) ? parsed.goals : demoGoals;
      if (parsed.profile && parsed.profile.email) {
        profile = {
          name: parsed.profile.name || "Користувач",
          email: parsed.profile.email,
          password: profile?.password || "123456",
        };
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
      }
      if (parsed.theme === "dark" || parsed.theme === "light") {
        applyTheme(parsed.theme);
      }
      persistState();
      updateProfileUi();
      showStatus("Дані успішно імпортовано.");
      renderApp();
    } catch (error) {
      console.error("Помилка імпорту:", error);
      showStatus("Не вдалося імпортувати файл. Перевір формат JSON.");
    }
  };

  reader.readAsText(file);
  importFile.value = "";
}

function loadTransactions() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    return demoTransactions;
  }

  try {
    return JSON.parse(saved);
  } catch (error) {
    console.error("Не вдалося зчитати транзакції:", error);
    return demoTransactions;
  }
}

function loadGoals() {
  const saved = localStorage.getItem(GOAL_STORAGE_KEY);

  if (!saved) {
    return demoGoals;
  }

  try {
    return JSON.parse(saved);
  } catch (error) {
    console.error("Не вдалося зчитати цілі:", error);
    return demoGoals;
  }
}

function loadProfile() {
  const saved = localStorage.getItem(PROFILE_STORAGE_KEY);

  if (!saved) {
    return null;
  }

  try {
    return JSON.parse(saved);
  } catch (error) {
    console.error("Не вдалося зчитати профіль:", error);
    return null;
  }
}

function persistState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  localStorage.setItem(GOAL_STORAGE_KEY, JSON.stringify(goals));
}

function renderApp() {
  renderSummary();
  renderChart();
  renderTransactions();
  renderBudgets();
  renderGoals();
  renderInsights();
  updateProfileUi();
}

function renderSummary() {
  const income = getTotalByType("income");
  const expenses = getTotalByType("expense");
  const balance = income - expenses;
  const savingsRate = income > 0 ? Math.round((Math.max(balance, 0) / income) * 100) : 0;

  const cards = [
    {
      tone: "balance",
      label: "Поточний баланс",
      value: formatCurrency(balance),
      note: balance >= 0 ? "Фінансовий результат місяця позитивний." : "Потрібно скоригувати витрати.",
    },
    {
      tone: "income",
      label: "Сума доходів",
      value: formatCurrency(income),
      note: "Усі зафіксовані надходження за обраний період.",
    },
    {
      tone: "expense",
      label: "Сума витрат",
      value: formatCurrency(expenses),
      note: "Поточні витрати з урахуванням усіх категорій.",
    },
    {
      tone: "savings",
      label: "Норма заощадження",
      value: `${savingsRate}%`,
      note: "Частка коштів, яка може бути спрямована на накопичення.",
    },
  ];

  summaryGrid.innerHTML = cards
    .map(
      (card) => `
        <article class="summary-card" data-tone="${card.tone}">
          <span>${card.label}</span>
          <strong>${card.value}</strong>
          <p>${card.note}</p>
        </article>
      `,
    )
    .join("");
}

function renderChart() {
  const series = getMonthlySeries();
  const maxValue = Math.max(...series.flatMap((item) => [item.income, item.expenses]), 1);

  chartBars.innerHTML = series
    .map((item) => {
      const incomeHeight = Math.max(12, Math.round((item.income / maxValue) * 180));
      const expenseHeight = Math.max(12, Math.round((item.expenses / maxValue) * 180));

      return `
        <div class="chart-column">
          <span class="chart-value">${formatCompact(item.income)} / ${formatCompact(item.expenses)}</span>
          <div class="chart-track">
            <div class="chart-bar income" style="height:${incomeHeight}px" title="Доходи: ${formatCurrency(item.income)}"></div>
            <div class="chart-bar expense" style="height:${expenseHeight}px" title="Витрати: ${formatCurrency(item.expenses)}"></div>
          </div>
          <span class="chart-label">${item.month}</span>
        </div>
      `;
    })
    .join("");
}

function renderTransactions() {
  const visibleTransactions = transactions.filter((item) => {
    const filterMatch = activeFilter === "all" ? true : item.type === activeFilter;
    const searchText = [item.title, item.category, item.note, item.date].join(" ").toLowerCase();
    const searchMatch = searchQuery ? searchText.includes(searchQuery) : true;

    return filterMatch && searchMatch;
  });

  if (visibleTransactions.length === 0) {
    transactionsList.innerHTML = '<p class="empty-state">Операції за цим фільтром поки відсутні.</p>';
    return;
  }

  transactionsList.innerHTML = visibleTransactions
    .sort((firstItem, secondItem) => secondItem.date.localeCompare(firstItem.date))
    .map(
      (item) => `
        <article class="transaction-item ${editingTransactionId === item.id ? "editing" : ""}">
          <div>
            <div class="transaction-topline">
              <div>
                <h3>${item.title}</h3>
                <p>${item.note || "Без додаткового коментаря."}</p>
              </div>
              <span class="metric-badge ${item.type === "expense" ? "expense" : ""}">
                ${item.type === "income" ? "Дохід" : "Витрата"}
              </span>
            </div>
            <p class="transaction-meta">${item.category} • ${formatDate(item.date)}</p>
          </div>
          <div class="transaction-actions">
            <strong class="${item.type === "income" ? "positive" : "negative"}">
              ${item.type === "income" ? "+" : "-"}${formatCurrency(item.amount)}
            </strong>
            <button class="ghost-inline" data-edit-id="${item.id}" type="button">Редагувати</button>
            <button class="transaction-delete" data-delete-id="${item.id}" type="button">Видалити</button>
          </div>
        </article>
      `,
    )
    .join("");
}

function renderBudgets() {
  const expensesByCategory = getExpensesByCategory();

  budgetList.innerHTML = budgetLimits
    .map((budget) => {
      const spent = expensesByCategory[budget.name] || 0;
      const progress = Math.min(100, Math.round((spent / budget.limit) * 100));
      const statusText =
        spent > budget.limit
          ? "Ліміт перевищено, бажано скоротити витрати."
          : `Залишок ліміту: ${formatCurrency(Math.max(budget.limit - spent, 0))}.`;

      return `
        <article class="budget-item">
          <header>
            <h3>${budget.name}</h3>
            <p>${formatCurrency(spent)} / ${formatCurrency(budget.limit)}</p>
          </header>
          <div class="progress-track">
            <div class="progress-fill tone-${budget.tone}" style="width:${progress}%"></div>
          </div>
          <p class="goal-footnote">${statusText}</p>
        </article>
      `;
    })
    .join("");
}

function renderGoals() {
  goalsList.innerHTML = goals
    .map((goal) => {
      const progress = Math.min(100, Math.round((goal.saved / goal.target) * 100));

      return `
        <article class="goal-item">
          <header>
            <h3>${goal.title}</h3>
            <p>${progress}% виконання</p>
          </header>
          <div class="progress-track">
            <div class="progress-fill tone-${goal.tone}" style="width:${progress}%"></div>
          </div>
          <div class="goal-topline goal-footnote">
            <p>Накопичено: ${formatCurrency(goal.saved)} з ${formatCurrency(goal.target)}</p>
            <p>Термін: ${goal.deadline}</p>
          </div>
          <div class="goal-topline goal-footnote">
            <p>Залишилось накопичити: ${formatCurrency(Math.max(goal.target - goal.saved, 0))}</p>
            <button class="transaction-delete" data-delete-goal-id="${goal.id}" type="button">Видалити</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderInsights() {
  const expensesByCategory = getExpensesByCategory();
  const biggestExpenseEntry = Object.entries(expensesByCategory).sort((firstItem, secondItem) => secondItem[1] - firstItem[1])[0];
  const income = getTotalByType("income");
  const expenses = getTotalByType("expense");
  const balance = income - expenses;
  const reserveGoal = goals[0];

  const insights = [
    {
      title: "Найбільша категорія витрат",
      text: biggestExpenseEntry
        ? `Найбільше коштів спрямовано на категорію "${biggestExpenseEntry[0]}" — ${formatCurrency(biggestExpenseEntry[1])}.`
        : "Система ще не має достатньо даних для оцінки структури витрат.",
    },
    {
      title: "Оцінка фінансового результату",
      text:
        balance >= 0
          ? `Поточний баланс становить ${formatCurrency(balance)}, тому бюджет залишається керованим.`
          : `Витрати перевищують доходи на ${formatCurrency(Math.abs(balance))}, тому варто переглянути необов'язкові платежі.`,
    },
    {
      title: "Прогрес резервного фонду",
      text: reserveGoal
        ? `Ціль "${reserveGoal.title}" виконана на ${Math.round((reserveGoal.saved / reserveGoal.target) * 100)}%, що допомагає підтримувати фінансову стабільність.`
        : "Фінансові цілі ще не додані.",
    },
  ];

  insightsList.innerHTML = insights
    .map(
      (insight) => `
        <article class="insight-item">
          <h3>${insight.title}</h3>
          <p>${insight.text}</p>
        </article>
      `,
    )
    .join("");
}

function startEditingTransaction(transactionId) {
  const transaction = transactions.find((item) => item.id === transactionId);

  if (!transaction) {
    return;
  }

  editingTransactionId = transaction.id;
  transactionForm.elements.type.value = transaction.type;
  transactionForm.elements.title.value = transaction.title;
  transactionForm.elements.category.value = transaction.category;
  transactionForm.elements.amount.value = String(transaction.amount);
  transactionForm.elements.date.value = transaction.date;
  transactionForm.elements.note.value = transaction.note;
  updateTransactionSubmitState();
  showStatus(`Редагування операції: ${transaction.title}.`);
  transactionForm.scrollIntoView({ behavior: "smooth", block: "center" });
  renderTransactions();
}

function resetTransactionForm() {
  editingTransactionId = null;
  transactionForm.reset();
  setDefaultFormDate();
  updateTransactionSubmitState();
}

function updateTransactionSubmitState() {
  const submitButton = transactionForm.querySelector('button[type="submit"]');

  if (!submitButton) {
    return;
  }

  submitButton.textContent = editingTransactionId ? "Зберегти зміни" : "Додати операцію";

  let cancelButton = document.querySelector("#cancelEditButton");

  if (editingTransactionId && !cancelButton) {
    cancelButton = document.createElement("button");
    cancelButton.id = "cancelEditButton";
    cancelButton.type = "button";
    cancelButton.className = "ghost-inline full-width";
    cancelButton.textContent = "Скасувати редагування";
    cancelButton.addEventListener("click", () => {
      resetTransactionForm();
      showStatus("Редагування скасовано.");
    });
    submitButton.insertAdjacentElement("afterend", cancelButton);
  }

  if (!editingTransactionId && cancelButton) {
    cancelButton.remove();
  }
}

function allocateSavings(amount, type) {
  if (type !== "income" || goals.length === 0) {
    return;
  }

  const reserveGoal = goals[0];
  reserveGoal.saved = Math.min(reserveGoal.target, reserveGoal.saved + Math.round(amount * 0.1));
}

function getExpensesByCategory() {
  return transactions
    .filter((item) => item.type === "expense")
    .reduce((accumulator, item) => {
      accumulator[item.category] = (accumulator[item.category] || 0) + item.amount;
      return accumulator;
    }, {});
}

function getTotalByType(type) {
  return transactions
    .filter((item) => item.type === type)
    .reduce((sum, item) => sum + item.amount, 0);
}

function getMonthlySeries() {
  const currentMonth = {
    month: "Тра",
    income: getTotalByType("income"),
    expenses: getTotalByType("expense"),
  };

  return monthlyBase.map((item) => (item.month === "Тра" ? currentMonth : item));
}

function formatCurrency(value) {
  return new Intl.NumberFormat("uk-UA", {
    style: "currency",
    currency: "UAH",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatCompact(value) {
  return new Intl.NumberFormat("uk-UA", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function formatDate(date) {
  return new Intl.DateTimeFormat("uk-UA", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

function setDefaultFormDate() {
  const dateInput = transactionForm.querySelector('input[name="date"]');
  dateInput.value = "2026-05-07";
}

function showStatus(message) {
  statusBox.textContent = message;
}

function openAuthModal() {
  const modal = document.querySelector("#authModal");
  const authForm = document.querySelector("#authForm");
  const title = document.querySelector("#authTitle");

  title.textContent = profile ? "Профіль користувача" : "Увійти або зареєструватися";
  authForm.elements.name.value = profile?.name || "";
  authForm.elements.email.value = profile?.email || "";
  authForm.elements.password.value = profile?.password || "";
  updateProfileUi();
  modal.classList.remove("hidden");
}

function closeAuthModal() {
  document.querySelector("#authModal").classList.add("hidden");
}

function updateProfileUi() {
  const profileBox = document.querySelector("#profileBox");
  const authToggle = document.querySelector("#authToggle");
  const logoutButton = document.querySelector("#logoutButton");

  if (profile) {
    profileBox.textContent = `Активний користувач: ${profile.name} (${profile.email}).`;
    authToggle.textContent = profile.name;
    logoutButton.style.display = "inline-flex";
  } else {
    profileBox.textContent = "Увійдіть або зареєструйте локальний профіль, щоб персоналізувати застосунок.";
    authToggle.textContent = "Увійти / Зареєструватися";
    logoutButton.style.display = "none";
  }
}

function showProfileStatus(message) {
  document.querySelector("#profileBox").textContent = message;
}

function toggleTheme() {
  applyTheme(loadTheme() === "dark" ? "light" : "dark");
}

function loadTheme() {
  return localStorage.getItem(THEME_STORAGE_KEY) || "light";
}

function applyTheme(theme) {
  document.body.dataset.theme = theme;
  localStorage.setItem(THEME_STORAGE_KEY, theme);
  const themeToggle = document.querySelector("#themeToggle");
  if (themeToggle) {
    themeToggle.textContent = theme === "dark" ? "Світла тема" : "Темна тема";
  }
}
