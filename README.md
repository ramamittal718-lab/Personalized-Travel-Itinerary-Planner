TripMate AI – Personalized Travel Itinerary Planner

Overview

TripMate AI is an AI-powered travel itinerary planner designed to simplify travel planning. It generates personalized travel itineraries based on user preferences such as destination, travel duration, budget, interests, and travel style.

The application uses Generative AI to provide customized travel suggestions and day-wise travel plans, helping users plan their trips more conveniently.

Problem Statement

Planning a trip manually can be time-consuming and confusing. Travelers often need to search multiple sources to find destinations, activities, and suitable travel plans within their budget.

TripMate AI aims to simplify this process by generating personalized travel itineraries through an AI-powered application.

Proposed Solution

TripMate AI provides a user-friendly interface where users enter their travel preferences. The application sends this information to the backend, where the Groq API and a Large Language Model are used to generate a personalized travel itinerary.

Features

- Personalized AI-generated travel itineraries
- Destination-based travel planning
- Travel duration selection
- Budget-based planning
- Interest-based recommendations
- Travel style customization
- AI-generated day-wise itinerary
- Interactive web interface

Technologies Used

Frontend

- HTML5
- CSS3
- JavaScript

Backend

- Python
- FastAPI
- Pydantic

Generative AI

- Groq API
- Llama Large Language Model

System Architecture

The application follows a frontend–backend architecture.

1. User enters travel preferences through the frontend.
2. JavaScript sends the data to the FastAPI backend.
3. Backend processes the request.
4. Groq API generates a personalized itinerary using the LLM.
5. The response is returned to the frontend.
6. The generated itinerary is displayed to the user.

Project Structure

TripMate-AI/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── backend/
│   ├── main.py
│   └── .env
│
└── README.md

API Endpoint

Method| Endpoint| Description
POST| "/plan"| Generates a personalized travel itinerary

Installation and Setup

1. Clone the Repository

git clone https://github.com/ramamittal718-lab/Personalized-Travel-Itinerary-Planner.git

2. Navigate to the Project Directory

cd TripMate-AI

3. Install Required Dependencies

pip install fastapi uvicorn groq python-dotenv pydantic

4. Configure Environment Variables

Create a ".env" file inside the backend folder and configure your Groq API key.

GROQ_API_KEY=your_groq_api_key

Never upload your API key to GitHub.

5. Start the Backend

Navigate to the backend folder:

cd backend

Run the FastAPI server:

uvicorn main:app --reload

6. Access API Documentation

Open the following URL in your browser:

http://127.0.0.1:8000/docs

7. Run the Frontend

Open "frontend/index.html" using Live Server in VS Code to access the TripMate AI interface.

How to Use

1. Open the TripMate AI application.
2. Enter your travel destination.
3. Select the number of travel days.
4. Choose your budget.
5. Select your interests.
6. Choose your preferred travel style.
7. Click the Generate Itinerary button.
8. View your personalized AI-generated travel plan.

Future Scope

- Weather API integration
- Interactive maps and location-based recommendations
- Hotel and transportation suggestions
- Travel expense breakdown
- Saved itineraries
- RAG-based travel recommendations
- AI agent-based travel planning

Project Purpose

This project was developed as part of a Generative AI learning and capstone project to gain practical experience in frontend development, backend API development, API integration, and Large Language Model-based application development.

---

TripMate AI – Plan your journey smarter with AI.
