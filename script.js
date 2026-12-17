
// ========================================
// 1. GET HTML ELEMENTS
// ========================================

const transactionForm = document.getElementById("transaction-form");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const incomeDisplay = document.getElementById("total-income");
const expenseDisplay = document.getElementById("total-expenses");
const balanceDisplay = document.getElementById("balance");

const transactionList = document.getElementById("transaction-list");
const filterType = document.getElementById("filter-type");


// ========================================
// 2. LOAD TRANSACTIONS FROM LOCAL STORAGE
// ========================================

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];


// ========================================
// 3. SAVE TRANSACTIONS
// ========================================

const saveTransactions = () => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
};


// ========================================
// 4. FORMAT AMOUNT IN INDIAN RUPEES
// ========================================

const formatAmount = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
};


// ========================================
// 5. DISPLAY TRANSACTIONS
// ========================================

const displayTransactions = () => {

    transactionList.innerHTML = "";

    // Get selected filter
    const selectedType = filterType.value;

    // Filter transactions
    const filteredTransactions = transactions.filter(transaction => {
        return selectedType === "all" ||
               transaction.type === selectedType;
    });

    // Display empty message
    if (filteredTransactions.length === 0) {

        transactionList.innerHTML =
            "<p>No transactions found. Add your first transaction!</p>";

        return;
    }

    // Display each transaction
    filteredTransactions.forEach(transaction => {

        const item = document.createElement("div");

        item.className = `transaction-item ${transaction.type}`;

        item.innerHTML = `
            <div>
                <strong>${transaction.description}</strong>
                <p>${transaction.category} | ${transaction.date}</p>
            </div>

            <div>
                <strong>
                    ${transaction.type === "income" ? "+" : "-"}
                    ${formatAmount(transaction.amount)}
                </strong>
            </div>

            <button class="delete-btn" data-id="${transaction.id}">
                Delete
            </button>
        `;

        transactionList.appendChild(item);

    });

};


// ========================================
// 6. UPDATE INCOME, EXPENSES AND BALANCE
// ========================================

const updateSummary = () => {

    // Calculate total income
    const totalIncome = transactions
        .filter(transaction => transaction.type === "income")
        .reduce((total, transaction) => total + transaction.amount, 0);

    // Calculate total expenses
    const totalExpenses = transactions
        .filter(transaction => transaction.type === "expense")
        .reduce((total, transaction) => total + transaction.amount, 0);

    // Calculate balance
    const balance = totalIncome - totalExpenses;

    // Update HTML
    incomeDisplay.textContent = formatAmount(totalIncome);
    expenseDisplay.textContent = formatAmount(totalExpenses);
    balanceDisplay.textContent = formatAmount(balance);

};


// ========================================
// 7. ADD NEW TRANSACTION
// ========================================

transactionForm.addEventListener("submit", (event) => {

    event.preventDefault();

    // Get form values
    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // Validate form fields
    if (!description || !category || !date) {

        alert("Please fill in all fields.");
        return;

    }

    // Validate amount
    if (!Number.isFinite(amount) || amount <= 0) {

        alert("Amount must be greater than zero.");
        return;

    }

    // Create transaction object
    const transaction = {

        id: Date.now(),
        description,
        amount,
        type,
        category,
        date

    };

    // Add transaction to array
    transactions.push(transaction);

    // Save data
    saveTransactions();

    // Update display and summary
    displayTransactions();
    updateSummary();

    // Reset form
    transactionForm.reset();

});


// ========================================
// 8. DELETE TRANSACTION
// ========================================

transactionList.addEventListener("click", (event) => {

    if (event.target.classList.contains("delete-btn")) {

        const transactionId = Number(event.target.dataset.id);

        // Remove selected transaction
        transactions = transactions.filter(transaction =>
            transaction.id !== transactionId
        );

        // Save updated data
        saveTransactions();

        // Refresh display and summary
        displayTransactions();
        updateSummary();

    }

});


// ========================================
// 9. FILTER TRANSACTIONS
// ========================================

filterType.addEventListener("change", () => {

    displayTransactions();

});


// ========================================
// 10. INITIAL DISPLAY WHEN PAGE LOADS
// ========================================

displayTransactions();
updateSummary();
