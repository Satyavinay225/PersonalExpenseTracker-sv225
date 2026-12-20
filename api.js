
const API_URL = "https://jsonplaceholder.typicode.com/posts";


// GET: Retrieve sample API data.
export async function loadAPIData() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {

            throw new Error("HTTP error: " + response.status);
        }
        const data = await response.json();

        return {
            success: true,
            data: data
        };

    } catch (error) {

        console.error("GET API error:", error);

        return {
            success: false,
            error: error.message
        };
    }
}


// POST: Send an expense to the demonstration API.
export async function sendExpenseToAPI(expense) {

    try {

        const response = await fetch(API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(expense)
        });

        if (!response.ok) {

            throw new Error("HTTP error: " + response.status);
        }

        const result = await response.json();

        console.log("POST API response:", result);

        return {
            success: true,
            data: result
        };

    } catch (error) {

        console.error("POST API error:", error);

        return {
            success: false,
            error: error.message
        };
    }
}
