const form = document.getElementById('entryForm');
const amountInput = document.getElementById('amount');
const dateInput = document.getElementById('date');
const hint = document.getElementById('hint');
const methodButtons = [...document.querySelectorAll('.method')];

let selectedMethod = 'Kaspi';
let entries = JSON.parse(localStorage.getItem('kassaEntries') || '[]');

const today = new Date();
dateInput.value = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

function money(value) {
  return new Intl.NumberFormat('kk-KZ', { maximumFractionDigits: 0 }).format(value) + ' ₸';
}

function save() {
  localStorage.setItem('kassaEntries', JSON.stringify(entries));
}

function renderList(method, elementId, totalId) {
  const list = document.getElementById(elementId);
  const total = entries.filter(item => item.method === method).reduce((sum, item) => sum + item.amount, 0);
  document.getElementById(totalId).textContent = money(total);
  list.innerHTML = '';
  const filtered = entries.filter(item => item.method === method).slice().reverse();
  if (!filtered.length) {
    const empty = document.createElement('li');
    empty.className = 'empty';
    empty.textContent = 'Hozircha yozuv yo‘q';
    list.appendChild(empty);
    return;
  }
  filtered.forEach(item => {
    const li = document.createElement('li');
    const date = document.createElement('span');
    const value = document.createElement('strong');
    date.textContent = new Date(item.date + 'T00:00:00').toLocaleDateString('uz-UZ');
    value.textContent = money(item.amount);
    li.append(date, value);
    list.appendChild(li);
  });
}

function render() {
  renderList('Kaspi', 'kaspiList', 'kaspiTotal');
  renderList('Naqd', 'cashList', 'cashTotal');
  const total = entries.reduce((sum, item) => sum + item.amount, 0);
  document.getElementById('grandTotal').textContent = money(total);
}

methodButtons.forEach(button => {
  button.addEventListener('click', () => {
    selectedMethod = button.dataset.method;
    methodButtons.forEach(item => item.classList.toggle('active', item === button));
    hint.textContent = selectedMethod + ' tanlandi.';
  });
});

form.addEventListener('submit', event => {
  event.preventDefault();
  const amount = Number(amountInput.value);
  if (!Number.isFinite(amount) || amount <= 0) {
    hint.textContent = 'Iltimos, to‘g‘ri summa kiriting.';
    amountInput.focus();
    return;
  }
  entries.push({ amount: Math.round(amount), method: selectedMethod, date: dateInput.value });
  save();
  render();
  amountInput.value = '';
  hint.textContent = 'Muvaffaqiyatli qo‘shildi!';
  amountInput.focus();
});

document.getElementById('clearAll').addEventListener('click', () => {
  if (!entries.length) {
    hint.textContent = 'O‘chirish uchun yozuv yo‘q.';
    return;
  }
  if (confirm('Barcha yozuvlarni o‘chirishni xohlaysizmi?')) {
    entries = [];
    save();
    render();
    hint.textContent = 'Barcha yozuvlar tozalandi.';
  }
});

render();
