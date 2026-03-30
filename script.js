const STORAGE_KEY = 'eaviCollegeExpenses';
const THEME_KEY = 'eaviTheme';

// DOM Elements
const expenseForm = document.getElementById('expenseForm');
const titleInput = document.getElementById('titleInput');
const amountInput = document.getElementById('amountInput');
const dateInput = document.getElementById('dateInput');
const categoryInput = document.getElementById('categoryInput');
const expenseList = document.getElementById('expenseList');
const clearAll = document.getElementById('clearAll');
const dailyAmount = document.getElementById('dailyAmount');
const monthlyAmount = document.getElementById('monthlyAmount');
const yearlyAmount = document.getElementById('yearlyAmount');

// Navigation
const navBtns = document.querySelectorAll('.nav-btn');
const views = document.querySelectorAll('.view');

// Settings
const menuBtn = document.getElementById('menuBtn');
const settingsPanel = document.getElementById('settingsPanel');
const settingsOverlay = document.getElementById('settingsOverlay');
const closeSettings = document.getElementById('closeSettings');
const darkModeToggle = document.getElementById('darkModeToggle');
const exportDataBtn = document.getElementById('exportDataBtn');
const deleteAllBtn = document.getElementById('deleteAllBtn');
const exportBtn = document.getElementById('exportBtn');
const reportsNavBtn = document.getElementById('reportsNavBtn');

// Edit Modal
const editModal = document.getElementById('editModal');
const editModalOverlay = document.getElementById('editModalOverlay');
const closeEditModal = document.getElementById('closeEditModal');
const cancelEdit = document.getElementById('cancelEdit');
const editForm = document.getElementById('editForm');
const editIndex = document.getElementById('editIndex');
const editTitle = document.getElementById('editTitle');
const editAmount = document.getElementById('editAmount');
const editDate = document.getElementById('editDate');
const editCategory = document.getElementById('editCategory');

// Reports
const filterBtns = document.querySelectorAll('.filter-btn');
const reportTotal = document.getElementById('reportTotal');
const reportCount = document.getElementById('reportCount');
const reportAverage = document.getElementById('reportAverage');
const categoryList = document.getElementById('categoryList');
const exportReportBtn = document.getElementById('exportReportBtn');

let currentFilter = 'week';

function formatMoney(value) {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    minimumFractionDigits: 2,
  }).format(value);
}

function formatShortMoney(value) {
  if (value >= 1000000) return 'Ksh ' + (value / 1000000).toFixed(1) + 'M';
  if (value >= 1000) return 'Ksh ' + (value / 1000).toFixed(1) + 'K';
  return formatMoney(value);
}

function getStoredExpenses() {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}

function saveExpenses(expenses) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

function updateSummary(expenses) {
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const month = now.getMonth();
  const year = now.getFullYear();

  const totals = expenses.reduce(
    (acc, item) => {
      const itemDate = new Date(item.date);
      const itemDay = itemDate.toISOString().slice(0, 10);
      if (itemDay === today) acc.daily += item.amount;
      if (itemDate.getMonth() === month && itemDate.getFullYear() === year) acc.monthly += item.amount;
      if (itemDate.getFullYear() === year) acc.yearly += item.amount;
      return acc;
    },
    { daily: 0, monthly: 0, yearly: 0 }
  );

  dailyAmount.textContent = formatShortMoney(totals.daily);
  monthlyAmount.textContent = formatShortMoney(totals.monthly);
  yearlyAmount.textContent = formatShortMoney(totals.yearly);
}

function renderExpenses(expenses) {
  expenseList.innerHTML = '';
  if (expenses.length === 0) {
    expenseList.innerHTML = '<li class="expense-item"><p style="text-align:center;color:var(--muted);">No expenses added yet.</p></li>';
    return;
  }

  expenses
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .forEach((expense, index) => {
      const item = document.createElement('li');
      item.className = 'expense-item';
      item.innerHTML = `
        <div class="expense-title">
          <strong>${expense.title}</strong>
          <span>${formatMoney(expense.amount)}</span>
        </div>
        <div class="expense-meta">
          <span>${expense.category}</span>
          <div class="expense-actions">
            <button class="edit-btn" data-index="${index}">Edit</button>
            <button class="delete-btn" data-index="${index}">Delete</button>
          </div>
        </div>
        <small style="color:var(--muted);font-size:0.8rem;">${expense.date}</small>
      `;
      expenseList.appendChild(item);
    });
}

function handleFormSubmit(event) {
  event.preventDefault();
  const title = titleInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const date = dateInput.value;
  const category = categoryInput.value;

  if (!title || !date || isNaN(amount) || amount <= 0) {
    return;
  }

  const expenses = getStoredExpenses();
  expenses.push({ title, amount, date, category });
  saveExpenses(expenses);
  renderExpenses(expenses);
  updateSummary(expenses);
  updateReports();
  expenseForm.reset();
  dateInput.value = new Date().toISOString().slice(0, 10);
  switchView('dashboard');
}

function handleExpenseListClick(event) {
  const deleteBtn = event.target.closest('.delete-btn');
  const editBtn = event.target.closest('.edit-btn');
  
  if (deleteBtn) {
    const index = Number(deleteBtn.dataset.index);
    const expenses = getStoredExpenses();
    expenses.splice(index, 1);
    saveExpenses(expenses);
    renderExpenses(expenses);
    updateSummary(expenses);
    updateReports();
  }
  
  if (editBtn) {
    const index = Number(editBtn.dataset.index);
    const expenses = getStoredExpenses();
    const expense = expenses[index];
    
    editIndex.value = index;
    editTitle.value = expense.title;
    editAmount.value = expense.amount;
    editDate.value = expense.date;
    editCategory.value = expense.category;
    
    editModal.classList.add('active');
    editModalOverlay.classList.add('active');
  }
}

function handleEditSubmit(event) {
  event.preventDefault();
  const index = Number(editIndex.value);
  const title = editTitle.value.trim();
  const amount = parseFloat(editAmount.value);
  const date = editDate.value;
  const category = editCategory.value;

  if (!title || !date || isNaN(amount) || amount <= 0) {
    return;
  }

  const expenses = getStoredExpenses();
  expenses[index] = { title, amount, date, category };
  saveExpenses(expenses);
  renderExpenses(expenses);
  updateSummary(expenses);
  updateReports();
  closeEditModalFn();
}

function closeEditModalFn() {
  editModal.classList.remove('active');
  editModalOverlay.classList.remove('active');
}

function handleClearAll() {
  if (confirm('Are you sure you want to delete all expenses?')) {
    localStorage.removeItem(STORAGE_KEY);
    renderExpenses([]);
    updateSummary([]);
    updateReports();
  }
}

// Navigation
function switchView(viewName) {
  views.forEach(v => v.classList.add('hidden'));
  navBtns.forEach(b => b.classList.remove('active'));
  
  const targetView = document.getElementById(viewName + 'View');
  const targetBtn = document.querySelector(`.nav-btn[data-view="${viewName}"]`);
  
  if (targetView) targetView.classList.remove('hidden');
  if (targetBtn) targetBtn.classList.add('active');
  
  if (viewName === 'reports') {
    updateReports();
  }
}

// Settings
function openSettings() {
  settingsPanel.classList.add('active');
  settingsOverlay.classList.add('active');
}

function closeSettingsFn() {
  settingsPanel.classList.remove('active');
  settingsOverlay.classList.remove('active');
}

function toggleDarkMode() {
  const isDark = darkModeToggle.checked;
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
}

function loadTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === 'dark') {
    darkModeToggle.checked = true;
    document.documentElement.setAttribute('data-theme', 'dark');
  }
}

// Export functions
function exportToCSV(expenses, filename) {
  if (expenses.length === 0) {
    alert('No expenses to export!');
    return;
  }
  
  const headers = ['Date', 'Title', 'Category', 'Amount (KES)'];
  const rows = expenses.map(e => [e.date, e.title, e.category, e.amount]);
  const csv = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n');
  
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
}

function exportAllData() {
  const expenses = getStoredExpenses();
  const now = new Date().toISOString().slice(0, 10);
  exportToCSV(expenses, `eavi_expenses_${now}.csv`);
}

function deleteAllData() {
  if (confirm('Are you sure you want to delete ALL data? This cannot be undone.')) {
    localStorage.removeItem(STORAGE_KEY);
    renderExpenses([]);
    updateSummary([]);
    updateReports();
    closeSettingsFn();
  }
}

// Reports
function updateReports() {
  const expenses = getStoredExpenses();
  const now = new Date();
  let filtered = [];
  
  if (currentFilter === 'week') {
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);
    filtered = expenses.filter(e => new Date(e.date) >= weekAgo);
  } else if (currentFilter === 'month') {
    filtered = expenses.filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
  } else {
    filtered = expenses.filter(e => new Date(e.date).getFullYear() === now.getFullYear());
  }
  
  const total = filtered.reduce((sum, e) => sum + e.amount, 0);
  const count = filtered.length;
  const average = count > 0 ? total / count : 0;
  
  reportTotal.textContent = formatShortMoney(total);
  reportCount.textContent = count;
  reportAverage.textContent = formatShortMoney(average);
  
  // Category breakdown
  const categories = {};
  filtered.forEach(e => {
    categories[e.category] = (categories[e.category] || 0) + e.amount;
  });
  
  const sorted = Object.entries(categories).sort((a, b) => b[1] - a[1]);
  const maxVal = sorted[0]?.[1] || 1;
  
  categoryList.innerHTML = sorted.map(([cat, val]) => `
    <div class="category-item">
      <div style="flex:1;">
        <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
          <span>${cat}</span>
          <span style="font-weight:600;">${formatShortMoney(val)}</span>
        </div>
        <div class="category-bar">
          <div class="category-fill" style="width:${(val / maxVal * 100).toFixed(1)}%"></div>
        </div>
      </div>
    </div>
  `).join('') || '<p style="text-align:center;color:var(--muted);">No data available</p>';
}

function exportReport() {
  const expenses = getStoredExpenses();
  const now = new Date();
  let filtered = [];
  let period = '';
  
  if (currentFilter === 'week') {
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);
    filtered = expenses.filter(e => new Date(e.date) >= weekAgo);
    period = 'week';
  } else if (currentFilter === 'month') {
    filtered = expenses.filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    period = 'month';
  } else {
    filtered = expenses.filter(e => new Date(e.date).getFullYear() === now.getFullYear());
    period = 'year';
  }
  
  const date = now.toISOString().slice(0, 10);
  exportToCSV(filtered, `eavi_report_${period}_${date}.csv`);
}

// Event Listeners
expenseForm.addEventListener('submit', handleFormSubmit);
expenseList.addEventListener('click', handleExpenseListClick);
clearAll.addEventListener('click', handleClearAll);
editForm.addEventListener('submit', handleEditSubmit);
closeEditModal.addEventListener('click', closeEditModalFn);
cancelEdit.addEventListener('click', closeEditModalFn);
editModalOverlay.addEventListener('click', closeEditModalFn);

navBtns.forEach(btn => {
  btn.addEventListener('click', () => switchView(btn.dataset.view));
});

menuBtn.addEventListener('click', openSettings);
closeSettings.addEventListener('click', closeSettingsFn);
settingsOverlay.addEventListener('click', closeSettingsFn);
darkModeToggle.addEventListener('change', toggleDarkMode);
exportDataBtn.addEventListener('click', exportAllData);
deleteAllBtn.addEventListener('click', deleteAllData);
exportBtn.addEventListener('click', exportAllData);
reportsNavBtn.addEventListener('click', () => switchView('reports'));

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.period;
    updateReports();
  });
});

exportReportBtn.addEventListener('click', exportReport);

function initialize() {
  const today = new Date().toISOString().slice(0, 10);
  dateInput.value = today;
  
  const expenses = getStoredExpenses();
  renderExpenses(expenses);
  updateSummary(expenses);
  loadTheme();
}

initialize();
