import os
import json

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from groq import Groq

load_dotenv()

api_key = os.getenv("GROQ_API_KEY")

if not api_key:
    raise RuntimeError("GROQ_API_KEY is missing from .env")

client = Groq(api_key=api_key)

app = FastAPI(
    title="TripMate AI",
    description="Personalized Travel Itinerary Planner",
    version="2.0.0"
)

# Frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5500",
        "http://127.0.0.1:5500"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# User input model
class TravelRequest(BaseModel):
    destination: str = Field(min_length=1)
    duration_days: int = Field(gt=0, le=14)
    budget: float = Field(ge=0)
    interests: list[str] = Field(min_length=1)
    travel_style: str
    additional_preferences: str = ""


# Daily itinerary model
class DayPlan(BaseModel):
    day: int
    title: str
    morning: str
    afternoon: str
    evening: str
    food: str
    travel_tip: str
    daily_estimated_cost: float = 0


# Budget model
class BudgetBreakdown(BaseModel):
    accommodation: float
    food: float
    transportation: float
    activities: float
    miscellaneous: float
    total_estimated: float
    budget_remaining: float


# Complete itinerary model
class ItineraryResponse(BaseModel):
    destination: str
    days: list[DayPlan]
    budget_breakdown: BudgetBreakdown


@app.get("/")
def home():
    return {
        "message": "TripMate AI Backend is running successfully!"
    }


@app.post("/plan")
def generate_itinerary(request: TravelRequest):

    prompt = f"""
    Create a detailed, personalized travel itinerary.

    Destination: {request.destination}
    Duration: {request.duration_days} days
    Total Budget: INR {request.budget}
    Interests: {", ".join(request.interests)}
    Travel Style: {request.travel_style}
    Additional Preferences: {request.additional_preferences}

    INSTRUCTIONS:

    1. Create exactly {request.duration_days} days.
    2. Recommend suitable tourist attractions and places to visit.
    3. Include attraction names, not just generic activities.
    4. Arrange nearby attractions together to reduce unnecessary travel.
    5. Provide a realistic morning, afternoon and evening schedule.
    6. Include suitable activities based on the user's interests.
    7. Include breakfast, lunch, dinner and local food suggestions.
    8. Estimate accommodation expenses for the complete trip.
    9. Estimate food expenses for the complete trip.
    10. Estimate transportation expenses for the complete trip.
    11. Estimate activity and sightseeing expenses for the complete trip.
    12. Include miscellaneous expenses such as parking or small extra costs.
    13. Keep the total estimated expenses within the user's budget as much as possible.
    14. Provide a daily estimated cost for each day.
    15. Include practical travel tips for every day.
    16. Suggest budget-saving options when useful.
    17. Consider the user's travel style and additional preferences.
    18. Avoid overloading the daily schedule.
    19. If the budget is unrealistic, suggest economical alternatives.
    20. Prices are estimates and are not verified live prices.
    21. Do not claim that hotels, restaurants or activities are booked.
    22. Return valid JSON only.

    Use this exact JSON structure:

    {{
        "destination": "{request.destination}",
        "days": [
            {{
                "day": 1,
                "title": "Day title",
                "morning": "Time, attraction name and activity",
                "afternoon": "Time, attraction name and activity",
                "evening": "Time, attraction name and activity",
                "food": "Breakfast, lunch, dinner and local food suggestions",
                "travel_tip": "Practical travel tips for the day",
                "daily_estimated_cost": 0
            }}
        ],
        "budget_breakdown": {{
            "accommodation": 0,
            "food": 0,
            "transportation": 0,
            "activities": 0,
            "miscellaneous": 0,
            "total_estimated": 0,
            "budget_remaining": 0
        }}
    }}

    IMPORTANT:
    - All budget values must be numeric, not strings.
    - Use INR for all estimated costs.
    - daily_estimated_cost must be numeric.
    - budget_remaining = user's budget minus total_estimated.
    - Include exactly the requested number of days.
    - Do not include markdown or explanations outside the JSON.
    """

    try:
        response = client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are TripMate AI, an expert personalized travel "
                        "planner. Help users save time by organizing attractions, "
                        "dining, daily activities and travel budgets into a "
                        "realistic itinerary. Return only valid JSON."
                    )
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.4,
            max_completion_tokens=4000,
            response_format={"type": "json_object"}
        )

        result = response.choices[0].message.content

        data = json.loads(result)

        itinerary = ItineraryResponse.model_validate(data)

        if len(itinerary.days) != request.duration_days:
            raise ValueError("Incorrect itinerary days")

        return {
            "success": True,
            "itinerary": itinerary.model_dump()
        }

    except Exception as e:
        print("ERROR:", str(e))

        raise HTTPException(
            status_code=500,
            detail="Unable to generate itinerary. Please try again."
        )