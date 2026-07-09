//

function updateClock(){
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  document.getElementById('clockTime').textContent = `${h}:${m}:${s}`;
}

updateClock();
setInterval(updateClock, 1000);

let transactions = [];
let currentType = 'expense';

const incomeCategories = ['Salary','Freelance','Gift','Investment','Other'];
const expenseCategories = ['Food','Transport','Bills','Shopping','Entertainment','Health','Other'];

// ---------- Elements ----------
const tapeList = document.getElementById('tapeList');
const tapeBalance = document.getElementById('tapeBalance');
const entryCount = document.getElementById('entryCount');
const totalIncomeEl = document.getElementById('totalIncome');
const totalExpenseEl = document.getElementById('totalExpense');
const totalBalanceEl = document.getElementById('totalBalance');
const categoryBreakdown = document.getElementById('categoryBreakdown');
const form = document.getElementById('entryForm');
const amountInput = document.getElementById('amount');
const dateInput = document.getElementById('date');
const categorySelect = document.getElementById('category');
const noteInput = document.getElementById('note');
const errorMsg = document.getElementById('errorMsg');
const submitBtn = document.getElementById('submitBtn');
const toggleBtns = document.querySelectorAll('.type-toggle button');
const todayDateEl = document.getElementById('todayDate');

// ---------- Init ----------
const today = new Date();
dateInput.value = today.toISOString().split('T')[0];
todayDateEl.textContent = today.toLocaleDateString('en-US', { weekday:'short', month:'numeric', day:'numeric', year:'numeric',});

function formatMoney(n){
  const sign = n < 0 ? '-' : '';
  return sign + '$' + Math.abs(n).toFixed(2);
}

function populateCategories(){
  const list = currentType === 'income' ? incomeCategories : expenseCategories;
  categorySelect.innerHTML = list.map(c => `<option>${c}</option>`).join('');
}
populateCategories();

// ---------- Type toggle ----------
toggleBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    toggleBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentType = btn.dataset.type;
    populateCategories();
    submitBtn.textContent = currentType === 'income' ? 'Add income' : 'Add expense';
  });
});

// ---------- Form submit ----------
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const amt = parseFloat(amountInput.value);
  if (!amt || amt <= 0){
    errorMsg.style.display = 'block';
    return;
  }
  errorMsg.style.display = 'none';

  transactions.unshift({
    id: Date.now(),
    type: currentType,
    amount: amt,
    category: categorySelect.value,
    date: dateInput.value,
    note: noteInput.value.trim()
  });

  amountInput.value = '';
  noteInput.value = '';
  amountInput.focus();

  render();
});

function deleteTransaction(id){
  transactions = transactions.filter(t => t.id !== id);
  render();
}

// ---------- Render ----------
function render(){
  // Receipt tape
  if (transactions.length === 0){
    tapeList.innerHTML = '<div class="tape-empty">No entries yet —<br>add your first below.</div>';
  } else {
    tapeList.innerHTML = transactions.map(t => {
      const sign = t.type === 'expense' ? '-' : '+';
      const cls = t.type === 'expense' ? 'expense' : 'income';
      const dateFmt = new Date(t.date + 'T00:00:00').toLocaleDateString('en-US', {month:'short', day:'numeric'});
      return `
        <li class="tape-item">
          <span class="label">${t.category}</span>
          <span class="amount ${cls}">${sign}${t.amount.toFixed(2)}</span>
          <button onclick="deleteTransaction(${t.id})" aria-label="Delete entry">VOID</button>
          <span class="meta">${dateFmt}${t.note ? ' · ' + t.note : ''}</span>
        </li>`;
    }).join('');
  }
  entryCount.textContent = transactions.length + (transactions.length === 1 ? ' entry recorded' : ' entries recorded');

  // Totals
  const income = transactions.filter(t => t.type === 'income').reduce((s,t) => s + t.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((s,t) => s + t.amount, 0);
  const balance = income - expense;

  totalIncomeEl.textContent = formatMoney(income);
  totalExpenseEl.textContent = formatMoney(expense);
  totalBalanceEl.textContent = formatMoney(balance);
  tapeBalance.textContent = formatMoney(balance);

  // Category breakdown (expenses only)
  const byCategory = {};
  transactions.filter(t => t.type === 'expense').forEach(t => {
    byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
  });
  const entries = Object.entries(byCategory).sort((a,b) => b[1] - a[1]);

  if (entries.length === 0){
    categoryBreakdown.innerHTML = '<div class="cat-empty">Nothing spent yet — categories will appear here.</div>';
  } else {
    const max = entries[0][1];
    categoryBreakdown.innerHTML = entries.map(([cat, amt]) => `
      <div class="cat-row">
        <span class="name">${cat}</span>
        <div class="cat-bar-bg"><div class="cat-bar-fill" style="width:${(amt/max*100).toFixed(1)}%"></div></div>
        <span class="amt">${formatMoney(amt)}</span>
      </div>
    `).join('');
  }
  let savings = [];

const savingSelect = document.getElementById('savingSelect');
const savingAmount = document.getElementById('savingAmount');
const addBtn = document.getElementById('addBtn');
const savingList = document.getElementById('savingList');

addBtn.addEventListener('click', function() {
  const goal = savingSelect.value;
  const amount = parseFloat(savingAmount.value);

  if (!goal) {
    alert('Please choose a saving goal.');
    return;
  }
  if (!amount || amount <= 0) {
    alert('Please enter a valid amount.');
    return;
  }

  savings.push({
    id: Date.now(),
    goal: goal,
    amount: amount
  });

  savingAmount.value = '';
  savingSelect.value = '';

  renderSavings();
});

function deleteSaving(id) {
  savings = savings.filter(s => s.id !== id);
  renderSavings();
}

function renderSavings() {
  if (savings.length === 0) {
    savingList.innerHTML = '<li>No savings added yet.</li>';
    return;
  }

  savingList.innerHTML = savings.map(s => `
    <li>
      ${s.goal} — $${s.amount.toFixed(2)}
      <button onclick="deleteSaving(${s.id})">Remove</button>
    </li>
  `).join('');
}

renderSavings();
}

render();
