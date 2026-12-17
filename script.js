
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

const themeToggle = document.getElementById("theme-toggle");
const categorySummaryList = document.getElementById("category-summary-list");
const categoryChart = document.getElementById("category-chart");

const exportButton = document.getElementById("export-csv");

const currencySelect = document.getElementById("currency-select");
const convertButton = document.getElementById("convert-currency");
const currencyResult = document.getElementById("currency-result");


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

    const selectedType = filterType.value;

    const filteredTransactions = transactions.filter(transaction => {
        return selectedType === "all" ||
               transaction.type === selectedType;
    });

    if (filteredTransactions.length === 0) {
        transactionList.innerHTML =
            "<p>No transactions found. Add your first transaction!</p>";
        return;
    }

    filteredTransactions.forEach(transaction => {

        const item = document.createElement("div");
        item.className = `transaction-item ${transaction.type}`;

        // Use textContent for user-entered descriptions
        const details = document.createElement("div");

        const description = document.createElement("strong");
        description.textContent = transaction.description;

        const metadata = document.createElement("p");
        metadata.textContent =
            `${transaction.category} | ${transaction.date}`;

        details.appendChild(description);
        details.appendChild(metadata);

        const amountDetails = document.createElement("div");
        const amountText = document.createElement("strong");

        amountText.textContent =
            `${transaction.type === "income" ? "+" : "-"} ${formatAmount(transaction.amount)}`;

        amountDetails.appendChild(amountText);

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.dataset.id = transaction.id;
        deleteButton.textContent = "Delete";

        item.appendChild(details);
        item.appendChild(amountDetails);
        item.appendChild(deleteButton);

        transactionList.appendChild(item);

    });

};


// ========================================
// 6. UPDATE INCOME, EXPENSES AND BALANCE
// ========================================

const updateSummary = () => {

    const totalIncome = transactions
        .filter(transaction => transaction.type === "income")
        .reduce((total, transaction) => total + transaction.amount, 0);

    const totalExpenses = transactions
        .filter(transaction => transaction.type === "expense")
        .reduce((total, transaction) => total + transaction.amount, 0);

    const balance = totalIncome - totalExpenses;

    incomeDisplay.textContent = formatAmount(totalIncome);
    expenseDisplay.textContent = formatAmount(totalExpenses);
    balanceDisplay.textContent = formatAmount(balance);

};


// ========================================
// 7. ADD NEW TRANSACTION
// ========================================

transactionForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    if (!description || !category || !date) {
        alert("Please fill in all fields.");
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Amount must be greater than zero.");
        return;
    }

    const transaction = {
        id: Date.now(),
        description,
        amount,
        type,
        category,
        date
    };

    transactions.push(transaction);

    saveTransactions();

    refreshDashboard();

    transactionForm.reset();

});


// ========================================
// 8. DELETE TRANSACTION
// ========================================

transactionList.addEventListener("click", (event) => {

    if (event.target.classList.contains("delete-btn")) {

        const transactionId = Number(event.target.dataset.id);

        transactions = transactions.filter(transaction =>
            transaction.id !== transactionId
        );

        saveTransactions();

        refreshDashboard();

    }

});


// ========================================
// 9. FILTER TRANSACTIONS
// ========================================

filterType.addEventListener("change", () => {
    displayTransactions();
});


// ========================================
// 10. REFRESH DASHBOARD
// ========================================

const refreshDashboard = () => {

    displayTransactions();
    updateSummary();
    updateCategorySummary();

};


// ========================================
// 11. DARK / LIGHT MODE
// ========================================

const savedTheme = localStorage.getItem("theme") || "light";

const applyTheme = (theme) => {

    document.body.classList.toggle("dark-mode", theme === "dark");

    themeToggle.textContent =
        theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";

    localStorage.setItem("theme", theme);

};

applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {

    const newTheme = document.body.classList.contains("dark-mode")
        ? "light"
        : "dark";

    applyTheme(newTheme);

});


// ========================================
// 12. CATEGORY-WISE SUMMARY AND CHART
// ========================================

const updateCategorySummary = () => {

    categorySummaryList.innerHTML = "";
    categoryChart.innerHTML = "";

    if (transactions.length === 0) {

        categorySummaryList.textContent =
            "No category data available yet.";

        categoryChart.textContent =
            "Add expenses to view the chart.";

        return;

    }

    const categoryData = {};

    transactions.forEach(transaction => {

        if (!categoryData[transaction.category]) {

            categoryData[transaction.category] = {
                income: 0,
                expense: 0
            };

        }

        categoryData[transaction.category][transaction.type] +=
            transaction.amount;

    });

    const categories = Object.keys(categoryData);

    categories.forEach(category => {

        const data = categoryData[category];

        const item = document.createElement("div");
        item.className = "category-item";

        const name = document.createElement("strong");
        name.textContent = category;

        const amounts = document.createElement("span");
        amounts.textContent =
            `Income: ${formatAmount(data.income)} | Expenses: ${formatAmount(data.expense)}`;

        item.appendChild(name);
        item.appendChild(amounts);

        categorySummaryList.appendChild(item);

    });

    // Create expense distribution chart

    const expenseCategories = categories
        .map(category => ({
            name: category,
            amount: categoryData[category].expense
        }))
        .filter(item => item.amount > 0);

    const totalExpenses = expenseCategories.reduce(
        (total, item) => total + item.amount, 0
    );

    if (totalExpenses === 0) {

        categoryChart.textContent =
            "No expenses available to display.";

        return;

    }

    expenseCategories.forEach(item => {

        const percentage = (item.amount / totalExpenses) * 100;

        const chartItem = document.createElement("div");
        chartItem.className = "chart-bar-item";

        const label = document.createElement("div");
        label.className = "chart-label";

        const categoryName = document.createElement("span");
        categoryName.textContent = item.name;

        const categoryPercentage = document.createElement("span");
        categoryPercentage.textContent = `${percentage.toFixed(1)}%`;

        label.appendChild(categoryName);
        label.appendChild(categoryPercentage);

        const bar = document.createElement("div");
        bar.className = "chart-bar";

        const fill = document.createElement("div");
        fill.className = "chart-fill";
        fill.style.width = `${percentage}%`;

        bar.appendChild(fill);

        chartItem.appendChild(label);
        chartItem.appendChild(bar);

        categoryChart.appendChild(chartItem);

    });

};


// ========================================
// 13. EXPORT TRANSACTIONS AS CSV
// ========================================

exportButton.addEventListener("click", () => {

    if (transactions.length === 0) {

        alert("No transactions available to export.");
        return;

    }

    const headers = [
        "Description",
        "Amount",
        "Type",
        "Category",
        "Date"
    ];

    const rows = transactions.map(transaction => [

        transaction.description,
        transaction.amount,
        transaction.type,
        transaction.category,
        transaction.date

    ]);

    const escapeCSV = (value) =>
        `"${String(value).replace(/"/g, '""')}"`;

    const csvContent = [
        headers,
        ...rows
    ].map(row =>
        row.map(escapeCSV).join(",")
    ).join("\r\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "income_expense_transactions.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

});


// ========================================
// 14. LIVE CURRENCY CONVERSION
// ========================================

const convertCurrency = async () => {

    const selectedCurrency = currencySelect.value;

    const balanceText = balanceDisplay.textContent;

    const totalIncome = transactions
        .filter(transaction => transaction.type === "income")
        .reduce((total, transaction) => total + transaction.amount, 0);

    const totalExpenses = transactions
        .filter(transaction => transaction.type === "expense")
        .reduce((total, transaction) => total + transaction.amount, 0);

    const balance = totalIncome - totalExpenses;

    currencyResult.textContent = "Fetching latest exchange rate...";

    convertButton.disabled = true;

    try {

        const response = await fetch(
            `https://open.er-api.com/v6/latest/INR`
        );

        if (!response.ok) {
            throw new Error("Unable to fetch exchange rate.");
        }

        const data = await response.json();

        if (data.result !== "success" ||
            !data.rates[selectedCurrency]) {

            throw new Error("Exchange rate is unavailable.");

        }

        const rate = data.rates[selectedCurrency];

        const convertedBalance = balance * rate;

        const formattedBalance = new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: selectedCurrency
        }).format(convertedBalance);

        currencyResult.textContent =
            `Balance in ${selectedCurrency}: ${formattedBalance} | Rate: 1 INR = ${rate.toFixed(4)} ${selectedCurrency} | Updated: ${data.time_last_update_utc}`;

    } catch (error) {

        currencyResult.textContent =
            "Currency conversion failed. Please check your internet connection and try again.";

        console.error("Currency conversion error:", error);

    } finally {

        convertButton.disabled = false;

    }

};

convertButton.addEventListener("click", convertCurrency);


// ========================================
// 15. INITIAL DISPLAY WHEN PAGE LOADS
// ========================================

refreshDashboard();
