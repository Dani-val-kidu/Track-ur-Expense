const balanceEl = document.getElementById('balance');
const incomeEl = document.getElementById('income');
const expenseEl = document.getElementById('expense');
const transactionList = document.getElementById('transaction-list');
const transactionForm = document.getElementById('transaction-form');
const descriptionInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const clearBtn = document.getElementById('clear-btn');

const STORAGE_KEY = 'expense-tracker-transactions';
let transactions = loadTransactions();

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function loadTransactions() {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}

function updateSummary() {
  const amounts = transactions.map(t => t.amount);
  const total = amounts.reduce((sum, value) => sum + value, 0);
  const income = amounts
    .filter(value => value > 0)
    .reduce((sum, value) => sum + value, 0);
  const expense = amounts
    .filter(value => value < 0)
    .reduce((sum, value) => sum + value, 0);

  balanceEl.textContent = formatCurrency(total);
  incomeEl.textContent = formatCurrency(income);
  expenseEl.textContent = formatCurrency(Math.abs(expense));
}

function createTransactionItem(transaction) {
  const li = document.createElement('li');
  li.classList.add('transaction-item');

  const desc = document.createElement('div');
  desc.innerHTML = `<strong>${transaction.description}</strong><span>${transaction.date}</span>`;

  const amount = document.createElement('div');
  amount.classList.add('transaction-amount');
  amount.classList.add(transaction.amount < 0 ? 'negative' : 'positive');
  amount.textContent = transaction.amount < 0
    ? `- ${formatCurrency(Math.abs(transaction.amount))}`
    : formatCurrency(transaction.amount);

  li.appendChild(desc);
  li.appendChild(amount);
  return li;
}

function renderTransactions() {
  transactionList.innerHTML = '';
  if (transactions.length === 0) {
    transactionList.innerHTML = '<li class="transaction-item"><span>No transactions yet. Add one above.</span></li>';
    return;
  }

  transactions.slice().reverse().forEach(transaction => {
    transactionList.appendChild(createTransactionItem(transaction));
  });
}

function getCurrentDate() {
  const date = new Date();
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

transactionForm.addEventListener('submit', event => {
  event.preventDefault();

  const description = descriptionInput.value.trim();
  const amount = parseFloat(amountInput.value);

  if (!description || Number.isNaN(amount) || amount === 0) {
    alert('Please enter a valid description and a non-zero amount.');
    return;
  }

  const transaction = {
    id: Date.now(),
    description,
    amount,
    date: getCurrentDate(),
  };

  transactions.push(transaction);
  saveTransactions();
  renderTransactions();
  updateSummary();

  transactionForm.reset();
  descriptionInput.focus();
});

clearBtn.addEventListener('click', () => {
  if (!transactions.length) return;
  const confirmed = confirm('Clear all transactions? This cannot be undone.');
  if (!confirmed) return;

  transactions = [];
  saveTransactions();
  renderTransactions();
  updateSummary();
});

renderTransactions();
updateSummary();
