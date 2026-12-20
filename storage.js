
const STORAGE_KEY = "expenses";

// Load expenses from Local Storage.
export function loadExpenses() {

    try {

        const savedExpenses = JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        ) || [];

        return savedExpenses.map(function(expense) {

            return {
                ...expense,
                id: expense.id || crypto.randomUUID(),
                amount: Number(expense.amount),
                category: expense.category || "Uncategorized"
            };
        });

    } catch (error) {

        console.error("Error loading expenses:", error);

        return [];
    }
}

export function saveExpenses(expenses) {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(expenses)
        );

    } catch (error) {

        console.error("Error saving expenses:", error);

        alert("Unable to save expenses in this browser.");
    }
}
