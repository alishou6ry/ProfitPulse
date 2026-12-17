// Mohamad Soliman · 19002980
const expenseForm = document.querySelector("#expense-form");
const expenseId = document.querySelector("#expense-id");
const expenseMessage = document.querySelector("#expense-error");
const cancelButton = document.querySelector("#cancel-expense");
const moreButton = document.querySelector("#more-expenses");
const fields = ["date", "description", "category", "type", "vendor", "amount", "payment", "notes"];
let showAll = false;

function editExpense(item) {
  expenseId.value = item.id;
  for (const field of fields) {
    document.querySelector("#ex-" + field).value = item[field];
  }
  document.querySelector("#expense-form-title").textContent = "Edit expense";
  document.querySelector("#save-expense").textContent = "Save changes";
  cancelButton.hidden = false;
  expenseMessage.textContent = "";
  document.querySelector("#ex-description").focus();
  window.scrollTo(0, 0);
}

function showExpenses() {
  const items = readRecords().expenses.sort(newestFirst);
  const table = document.querySelector("#expense-recent");
  table.textContent = "";
  moreButton.hidden = items.length <= 8;
  moreButton.textContent = showAll ? "Show recent expenses" : "Show all expenses";
  if (!items.length) emptyRow(table, "No expenses recorded.");
  for (const item of showAll ? items : items.slice(0, 8)) {
    const row = addRow(table, [dateLabel(item.date), item.category, money(item.amount)]);
    const button = document.querySelector("#edit-action").content.querySelector("button").cloneNode(true);
    button.title = item.description;
    button.addEventListener("click", function () {
      editExpense(item);
    });
    row.insertCell().appendChild(button);
  }
}

function clearExpense() {
  expenseForm.reset();
  expenseId.value = "";
  document.querySelector("#expense-form-title").textContent = "New expense";
  document.querySelector("#save-expense").textContent = "Save expense";
  cancelButton.hidden = true;
  expenseMessage.textContent = "";
}

moreButton.addEventListener("click", function () {
  showAll = !showAll;
  showExpenses();
});
cancelButton.addEventListener("click", clearExpense);
expenseForm.addEventListener("submit", function (event) {
  event.preventDefault();
  expenseMessage.textContent = "";
  try {
    const item = {};
    for (const field of fields) {
      item[field] = document.querySelector("#ex-" + field).value.trim();
    }
    if (!validMonth(item.date.slice(0, -3))) throw new Error("Choose a valid expense date.");
    if (!item.description) throw new Error("Enter an expense description.");
    if (!item.category) throw new Error("Choose a cost category.");
    if (!item.type) throw new Error("Choose a cost type.");
    item.amount = readAmount("#ex-amount");

    const data = readRecords();
    if (data.unreadable) return;
    const id = expenseId.value;
    if (id) {
      const index = data.expenses.findIndex(expense => expense.id === id);
      if (index < 0) throw new Error("This expense no longer exists.");
      item.id = id;
      data.expenses[index] = item;
    } else {
      item.id = "expense-" + Date.now();
      data.expenses.push(item);
    }
    if (!saveData(APP_KEY, data)) return;
    clearExpense();
    expenseMessage.className = "form-success";
    expenseMessage.textContent = id ? "Expense updated successfully." : "Expense saved successfully.";
    showExpenses();
  } catch (error) {
    expenseMessage.className = "form-error";
    expenseMessage.textContent = error.message;
  }
});

showExpenses();
