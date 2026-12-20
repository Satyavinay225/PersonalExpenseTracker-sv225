
import { loadExpenses, saveExpenses } from "./storage.js";

import { loadAPIData, sendExpenseToAPI } from "./api.js";

const dashboard = document.querySelector(".dashboard");
const categoryPage = document.querySelector(".category-page");

const form = document.getElementById("expense-form");

const description = document.querySelector("#description");
const amount = document.querySelector("#amount");
const date = document.querySelector("#date");

const spendingOverview = document.querySelector(".spending-overview");
const spendingChart = document.querySelector("#spending-chart");

const categoryTitle = document.querySelector(".category-title");
const categoryTotal = document.querySelector(".category-total");
const categoryTransactions = document.querySelector(".category-transactions");

const categoryTransactionsList = document.querySelector(
    "#category-transactions-list"
);

const sidebarLinks = document.querySelectorAll(".sidebar a");

const dashboardTableBody = document.querySelector(
    ".recent-transactions tbody"
);

const summaryValues = document.querySelectorAll(".summary-card h2");

const categoryTotalValue = categoryTotal.querySelector("h2");

const categoryTableHeading = categoryTransactions.querySelector("h2");

const submitButton = form.querySelector('button[type="submit"]');


const categories = [
    "Food",
    "Health",
    "Travelling",
    "Shopping",
    "Household",
    "Personal"
];

const totalIncome = 50000;

let expenses = loadExpenses();

let selectedCategory = "";

let editingExpenseId = null;


// Generate unique expense ID.
function generateId() {

    if (crypto.randomUUID) {
        return crypto.randomUUID();
    }

    return Date.now().toString() +
        Math.random().toString(16).slice(2);
}


// Format Indian Rupees.
function formatMoney(value) {

    return "₹" + Number(value).toFixed(2);
}


// Get today's date.
function getTodayDate() {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(today.getMonth() + 1).padStart(2, "0");

    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


function displayDashboardExpenses() {

    dashboardTableBody.innerHTML = "";

    const sortedExpenses = [...expenses].reverse();

    if (sortedExpenses.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 4;

        cell.textContent = "No expenses added yet.";

        row.appendChild(cell);

        dashboardTableBody.appendChild(row);

        return;
    }

    sortedExpenses.forEach(function(expense) {

        const row = document.createElement("tr");

        const descriptionCell = document.createElement("td");
        const categoryCell = document.createElement("td");
        const amountCell = document.createElement("td");
        const dateCell = document.createElement("td");

        descriptionCell.textContent = expense.description;

        categoryCell.textContent = expense.category;

        amountCell.textContent = formatMoney(expense.amount);

        dateCell.textContent = expense.date;

        row.appendChild(descriptionCell);
        row.appendChild(categoryCell);
        row.appendChild(amountCell);
        row.appendChild(dateCell);

        dashboardTableBody.appendChild(row);
    });
}


function displayCategoryExpenses() {

    categoryTransactionsList.innerHTML = "";

    const categoryExpenses = expenses.filter(function(expense) {

        return expense.category === selectedCategory;
    });

    const sortedExpenses = [...categoryExpenses].reverse();

    if (sortedExpenses.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 4;

        cell.textContent = "No expenses in this category yet.";

        row.appendChild(cell);

        categoryTransactionsList.appendChild(row);
    }

    sortedExpenses.forEach(function(expense) {

        const row = document.createElement("tr");

        const descriptionCell = document.createElement("td");
        const amountCell = document.createElement("td");
        const dateCell = document.createElement("td");
        const actionsCell = document.createElement("td");

        descriptionCell.textContent = expense.description;

        amountCell.textContent = formatMoney(expense.amount);

        dateCell.textContent = expense.date;


        // Edit button.
        const editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.type = "button";

        editButton.className = "edit-btn";

        editButton.addEventListener("click", function() {

            editExpense(expense.id);
        });


        // Delete button.
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.type = "button";

        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {

            deleteExpense(expense.id);
        });


        actionsCell.appendChild(editButton);

        actionsCell.appendChild(deleteButton);

        row.appendChild(descriptionCell);

        row.appendChild(amountCell);

        row.appendChild(dateCell);

        row.appendChild(actionsCell);

        categoryTransactionsList.appendChild(row);
    });


    // Calculate category total.
    const total = categoryExpenses.reduce(function(sum, expense) {

        return sum + expense.amount;

    }, 0);

    categoryTotalValue.textContent = formatMoney(total);
}
function updateDashboard() {

    // Calculate total spending.
    const totalSpending = expenses.reduce(function(sum, expense) {

        return sum + expense.amount;

    }, 0);


    // Calculate today's expenses.
    const todayExpenses = expenses
        .filter(function(expense) {

            return expense.date === getTodayDate();

        })
        .reduce(function(sum, expense) {

            return sum + expense.amount;

        }, 0);


    // Calculate average expense.
    const averageExpense = expenses.length > 0
        ? totalSpending / expenses.length
        : 0;


    // Update dashboard cards.
    summaryValues[0].textContent = formatMoney(totalIncome);

    summaryValues[1].textContent = formatMoney(totalSpending);

    summaryValues[2].textContent = formatMoney(todayExpenses);

    summaryValues[3].textContent = formatMoney(averageExpense);


    drawChart();
}

function editExpense(id) {

    const expense = expenses.find(function(item) {

        return item.id === id;
    });

    if (!expense) {
        return;
    }

    description.value = expense.description;

    amount.value = expense.amount;

    date.value = expense.date;

    editingExpenseId = id;

    submitButton.textContent = "Update Expense";

    form.scrollIntoView({
        behavior: "smooth"
    });
}


function deleteExpense(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this expense?"
    );

    if (!confirmDelete) {
        return;
    }

    expenses = expenses.filter(function(expense) {

        return expense.id !== id;
    });

    saveExpenses(expenses);

    refreshDisplay();
}

function refreshDisplay() {

    displayDashboardExpenses();

    if (selectedCategory !== "") {

        displayCategoryExpenses();
    }

    updateDashboard();
}

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const descriptionValue = description.value.trim();

    const amountValue = Number(amount.value);

    const dateValue = date.value;


    // Validate input.
    if (
        descriptionValue === "" ||
        !Number.isFinite(amountValue) ||
        amountValue <= 0 ||
        dateValue === ""
    ) {

        alert("Please enter valid expense details.");

        return;
    }


    // Check selected category.
    if (selectedCategory === "") {

        alert("Please select a category first.");

        return;
    }


    // Update existing expense.
    if (editingExpenseId !== null) {

        expenses = expenses.map(function(expense) {

            if (expense.id === editingExpenseId) {

                return {
                    ...expense,
                    description: descriptionValue,
                    amount: amountValue,
                    date: dateValue
                };
            }

            return expense;
        });

        editingExpenseId = null;

        submitButton.textContent = "Save Expense";
    }


    // Add new expense.
    else {

        const expense = {

            id: generateId(),

            description: descriptionValue,

            amount: amountValue,

            date: dateValue,

            category: selectedCategory
        };

        expenses.push(expense);

        // Send a demonstration POST request.
        sendExpenseToAPI(expense);
    }


    saveExpenses(expenses);

    refreshDisplay();

    form.reset();
});

sidebarLinks.forEach(function(link) {

    link.addEventListener("click", function(event) {

        event.preventDefault();

        // Read text without the emoji.
        const emoji = link.querySelector("span");

        const clickedItem = link.textContent
            .replace(emoji ? emoji.textContent : "", "")
            .trim();


        // Home opens the original dashboard.
        if (clickedItem === "Home") {

            dashboard.style.display = "block";

            categoryPage.style.display = "none";

            selectedCategory = "";

            form.reset();

            editingExpenseId = null;

            submitButton.textContent = "Save Expense";

            return;
        }


        // Other links open category pages.
        if (!categories.includes(clickedItem)) {
            return;
        }

        selectedCategory = clickedItem;

        dashboard.style.display = "none";

        categoryPage.style.display = "block";

        categoryTitle.textContent = selectedCategory + " Expenses";

        categoryTableHeading.textContent =
            "Recent " + selectedCategory + " Transactions";


        form.reset();

        editingExpenseId = null;

        submitButton.textContent = "Save Expense";

        displayCategoryExpenses();
    });
});

function drawChart() {

    const ctx = spendingChart.getContext("2d");

    const chartWidth = spendingChart.width;

    const chartHeight = spendingChart.height;

    const chartCategories = [...categories];


    // Include old uncategorized records if present.
    if (expenses.some(function(expense) {

        return expense.category === "Uncategorized";

    })) {

        chartCategories.push("Uncategorized");
    }


    // Calculate spending per category.
    const totals = chartCategories.map(function(category) {

        return expenses
            .filter(function(expense) {

                return expense.category === category;
            })
            .reduce(function(sum, expense) {

                return sum + expense.amount;

            }, 0);
    });


    ctx.clearRect(0, 0, chartWidth, chartHeight);

    const padding = 15;

    const chartBottom = chartHeight - 45;

    const maxBarHeight = chartBottom - 65;

    const gap = 8;

    const barWidth =
        (chartWidth - padding * 2 - gap * (chartCategories.length - 1))
        / chartCategories.length;

    const maxValue = Math.max(...totals, 100);


    // Baseline.
    ctx.beginPath();

    ctx.moveTo(padding, chartBottom);

    ctx.lineTo(chartWidth - padding, chartBottom);

    ctx.strokeStyle = "#777777";

    ctx.stroke();


    chartCategories.forEach(function(category, index) {

        const barHeight =
            (totals[index] / maxValue) * maxBarHeight;

        const x = padding + index * (barWidth + gap);

        const y = chartBottom - barHeight;


        // Draw bar.
        ctx.fillStyle = "#8b5cf6";

        ctx.fillRect(x, y, barWidth, barHeight);


        // Amount label.
        ctx.fillStyle = "#ffffff";

        ctx.font = "10px Arial";

        ctx.textAlign = "center";

        ctx.fillText(
            "₹" + totals[index].toFixed(0),
            x + barWidth / 2,
            Math.max(y - 8, 12)
        );


        // Category label.
        ctx.font = "9px Arial";

        ctx.fillText(
            category,
            x + barWidth / 2,
            chartBottom + 18
        );
    });
}

const apiStatus = document.createElement("p");

apiStatus.textContent = "API: Waiting...";

apiStatus.style.marginTop = "12px";

spendingOverview.appendChild(apiStatus);


async function initializeAPI() {

    apiStatus.textContent = "Loading API data...";

    const result = await loadAPIData();

    if (result.success) {

        apiStatus.textContent =
            "API connected successfully. Received " +
            result.data.length +
            " sample records.";

    } else {

        apiStatus.textContent =
            "API error: " + result.error;
    }
}


dashboard.style.display = "block";

categoryPage.style.display = "none";

saveExpenses(expenses);

refreshDisplay();


initializeAPI();
