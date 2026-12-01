const tripForm = document.getElementById("tripForm");
const generateBtn = document.getElementById("generateBtn");
const loading = document.getElementById("loading");
const result = document.getElementById("result");

// Backend API URL
const API_URL = "http://127.0.0.1:8000/plan";

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(Number(amount) || 0);
}

// Form submit
tripForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const destination = document.getElementById("destination").value.trim();
    const duration = Number(document.getElementById("duration").value);
    const budget = Number(document.getElementById("budget").value);
    const travelStyle = document.getElementById("travelStyle").value;
    const preferences = document.getElementById("preferences").value.trim();

    // Selected interests
    const interests = Array.from(
        document.querySelectorAll('input[name="interests"]:checked')
    ).map(item => item.value);

    // Validation
    if (!destination || !duration || !budget) {
        showError("Please fill in all required details.");
        return;
    }

    if (duration < 1 || budget < 1) {
        showError("Duration and budget must be greater than zero.");
        return;
    }

    if (interests.length === 0) {
        showError("Please select at least one travel interest.");
        return;
    }

    // Loading state
    result.innerHTML = "";
    loading.classList.remove("hidden");
    generateBtn.disabled = true;
    generateBtn.textContent = "Generating Your Trip...";

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                destination: destination,
                duration_days: duration,
                budget: budget,
                interests: interests,
                travel_style: travelStyle,
                additional_preferences: preferences
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || "Unable to generate your travel plan."
            );
        }

        if (data.success && data.itinerary) {
            displayItinerary(data.itinerary);
        } else {
            throw new Error("No itinerary received from the AI.");
        }

    } catch (error) {
        showError(
            "Unable to generate your trip. Please check that the backend is running and try again. " +
            error.message
        );

    } finally {
        loading.classList.add("hidden");
        generateBtn.disabled = false;
        generateBtn.textContent = "Generate My Travel Plan";
    }
});

// Display itinerary
function displayItinerary(itinerary) {
    result.innerHTML = "";

    const mainCard = document.createElement("div");
    mainCard.className = "result-card";

    // Main heading
    const title = document.createElement("h2");
    title.textContent = "Your AI Travel Itinerary: " + itinerary.destination;
    mainCard.appendChild(title);

    // Budget breakdown section
    if (itinerary.budget_breakdown) {
        displayBudget(itinerary.budget_breakdown, mainCard);
    }

    // Day-wise itinerary
    const days = itinerary.days || [];

    days.forEach(day => {
        const dayCard = document.createElement("div");
        dayCard.className = "day-card";

        const dayTitle = document.createElement("h3");
        dayTitle.textContent =
            "Day " + day.day + " - " + (day.title || "Travel Plan");

        dayCard.appendChild(dayTitle);

        // Daily estimated cost
        addDetail(
            dayCard,
            "Estimated Daily Cost",
            formatCurrency(day.daily_estimated_cost || 0)
        );

        addDetail(dayCard, "Morning", day.morning);
        addDetail(dayCard, "Afternoon", day.afternoon);
        addDetail(dayCard, "Evening", day.evening);
        addDetail(dayCard, "Food", day.food);
        addDetail(dayCard, "Travel Tip", day.travel_tip);

        mainCard.appendChild(dayCard);
    });

    result.appendChild(mainCard);

    result.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// Display budget breakdown
function displayBudget(budget, container) {
    const budgetSection = document.createElement("div");
    budgetSection.className = "budget-section";

    const budgetTitle = document.createElement("h3");
    budgetTitle.textContent = "Your Budget Breakdown";
    budgetSection.appendChild(budgetTitle);

    const budgetGrid = document.createElement("div");
    budgetGrid.className = "budget-grid";

    const budgetItems = [
        ["Accommodation", budget.accommodation],
        ["Food", budget.food],
        ["Transportation", budget.transportation],
        ["Activities", budget.activities],
        ["Miscellaneous", budget.miscellaneous],
        ["Total Estimated Cost", budget.total_estimated],
        ["Budget Remaining", budget.budget_remaining]
    ];

    budgetItems.forEach(([label, amount]) => {
        const card = document.createElement("div");
        card.className = "budget-card";

        const cardLabel = document.createElement("p");
        cardLabel.textContent = label;

        const cardAmount = document.createElement("h3");
        cardAmount.textContent = formatCurrency(amount);

        card.appendChild(cardLabel);
        card.appendChild(cardAmount);

        budgetGrid.appendChild(card);
    });

    budgetSection.appendChild(budgetGrid);
    container.appendChild(budgetSection);
}

// Add detail to a card
function addDetail(container, label, value) {
    if (value === undefined || value === null || value === "") return;

    const paragraph = document.createElement("p");

    const strong = document.createElement("strong");
    strong.textContent = label + ": ";

    const text = document.createTextNode(String(value));

    paragraph.appendChild(strong);
    paragraph.appendChild(text);

    container.appendChild(paragraph);
}

// Error display
function showError(message) {
    result.innerHTML = "";

    const errorBox = document.createElement("div");
    errorBox.className = "error-message";
    errorBox.textContent = message;

    result.appendChild(errorBox);

    result.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}