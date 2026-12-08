# Smart FPL

**Fantasy Premier League intelligence, simplified.**

Smart FPL is an independent, data-driven Fantasy Premier League analytics and decision-support platform designed to help FPL managers make more informed decisions through player statistics, fixture analysis, squad evaluation and custom recommendation algorithms.

The platform combines an interactive React frontend with a FastAPI backend, integrating real-world data from the official Fantasy Premier League API.

## Project Motivation

Keeping track of every Premier League match, player performance and upcoming fixture can be challenging for fantasy football managers.

Smart FPL was developed as a personal learning and portfolio project to make football statistics more accessible, interactive and actionable through a unified analytics platform.

## Current Status

**Version 0.1.0 — Initial MVP**

The core analytics platform is functional, including real FPL data integration, player analytics, fixture intelligence, squad evaluation and recommendation systems.

User authentication, persistent squad storage and production deployment are planned for future releases.

## Features

### Player Analytics

- Real FPL player statistics
- Interactive player search
- Side-by-side player comparison
- Historical gameweek performance charts
- Upcoming fixture difficulty analysis
- Goals, assists, form, ownership and underlying performance metrics

### Fixture Intelligence

- Premier League fixture schedules
- Team-specific fixture analysis
- Fixture difficulty ratings
- Match scores and live fixture updates
- Automatic fixture data refreshing

### Squad Builder

- Interactive football pitch interface
- Eight supported formations
- Manual starting XI selection
- Four-player substitute bench
- Position-based player selection
- Duplicate player prevention

### Squad Intelligence

- Overall squad rating
- Starting XI and bench ratings
- Total squad value
- Positional strength analysis
- Rating data coverage
- Automated squad insights

### Transfer Recommendations

- Identification of weaker starting XI players
- Position-specific replacement recommendations
- Player rating comparisons
- Potential rating improvements
- Transfer price differences

### Captaincy Intelligence

- Captain and vice-captain recommendations
- Captaincy candidate rankings
- Form and fixture-based evaluation
- Player availability adjustments
- Underlying performance analysis

## Intelligence Methodology

Smart FPL uses custom, rule-based analytical algorithms rather than machine learning models.

### Player Rating Model

Players are evaluated using a weighted scoring system incorporating five performance categories.

| Component | Weight |
|---|---:|
| Recent form | 30% |
| Overall performance | 25% |
| Upcoming fixtures | 20% |
| Underlying statistics | 15% |
| Playing time | 10% |

The model incorporates position-specific normalization, minimum playing-time considerations and player availability adjustments.

### Squad Rating Model

The overall squad rating is calculated using a weighted combination of starting XI and bench ratings.

| Component | Weight |
|---|---:|
| Starting XI | 85% |
| Substitute bench | 15% |

Rating coverage is reported to account for players with insufficient evaluation data.

### Captaincy Rating Model

Captaincy candidates are evaluated using a separate scoring model focused on upcoming gameweek suitability.

| Component | Weight |
|---|---:|
| Upcoming fixtures | 30% |
| Recent form | 30% |
| Underlying statistics | 20% |
| Playing time | 15% |
| Home advantage | 5% |

Player availability is also incorporated into the final captaincy score.

### Transfer Recommendation Model

The recommendation engine identifies lower-rated starting XI players and evaluates potential replacements based on:

- Positional compatibility
- Player rating improvement
- Recent performance
- Playing time
- Player availability

Recommendations are presented alongside their potential rating improvement and price difference.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Python, FastAPI |
| Data validation | Pydantic |
| HTTP integration | Requests |
| Data source | Official Fantasy Premier League API |
| Code quality | ESLint, Ruff |
| Version control | Git, GitHub |
| Database (planned) | PostgreSQL, SQLAlchemy |

## System Architecture

```mermaid
flowchart TD
    A[Official FPL API] --> B[FastAPI Backend]
    B --> C[Data Processing and Caching]
    C --> D[Player Analytics]
    C --> E[Fixture Intelligence]
    C --> F[Squad Intelligence Engine]
    D --> G[REST API]
    E --> G
    F --> G
    G --> H[React Frontend]
    H --> I[Interactive User Interface]
```

The backend retrieves, processes and caches FPL data before exposing structured information through REST API endpoints.

The frontend consumes these endpoints to display player statistics, fixtures, squad evaluations and recommendations.

## Project Structure

```text
smart-fpl/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── api/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── database/
│   ├── requirements.txt
│   └── ruff.toml
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   └── App.jsx
│   └── package.json
│
├── .env.example
├── .gitignore
└── README.md
```

## API Endpoints

### Player Analytics

| Method | Endpoint | Description |
|---|---|---|
| GET | `/players` | Retrieve player data |
| GET | `/players/search?name=` | Search for players |
| GET | `/players/{player_id}` | Retrieve individual player details |
| GET | `/players/{player_id}/history` | Retrieve historical performance |

### Fixture Intelligence

| Method | Endpoint | Description |
|---|---|---|
| GET | `/teams/fixtures` | Retrieve team fixture information |

### Squad Intelligence

| Method | Endpoint | Description |
|---|---|---|
| POST | `/squad/analytics` | Evaluate squad performance |
| POST | `/squad/recommendations` | Generate transfer recommendations |
| POST | `/squad/captaincy` | Generate captaincy recommendations |
| POST | `/squad/lineup` | Evaluate alternative starting lineups |

The lineup optimisation endpoint is implemented in the backend but is not yet integrated into the frontend.

### System

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API root |
| GET | `/health` | Backend health check |

Interactive API documentation is available through Swagger UI and ReDoc.

## Getting Started

### Prerequisites

- Python
- Node.js and npm
- Git
- Internet connection for retrieving FPL data

### Backend Setup

Navigate to the backend directory:

```bash
cd backend
python -m venv venv
```

Activate the virtual environment.

Windows:

```bash
venv\Scripts\activate
```

macOS / Linux:

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
python -m uvicorn app.main:app --reload
```

Backend URL: http://127.0.0.1:8000

Swagger UI: http://127.0.0.1:8000/docs

ReDoc: http://127.0.0.1:8000/redoc

### Frontend Setup

Open a second terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: http://localhost:5173

Both the frontend and backend must be running for the analytics features to work.

## Code Quality

Frontend linting:

```bash
cd frontend
npm run lint
```

Frontend production build:

```bash
npm run build
```

Backend linting:

```bash
cd backend
ruff check .
```

## Current Limitations

- User authentication is not yet implemented.
- Squads cannot currently be saved to a persistent database.
- Automatic FPL team import is not available.
- Transfer recommendations do not enforce affordability or maximum players per club.
- The squad builder does not enforce all official FPL squad composition rules.
- Intelligence algorithms have not yet undergone comprehensive historical backtesting.
- Rating scores are analytical indicators, not predicted FPL points.
- Data availability depends on the official FPL API.
- The application is currently configured for local development.

## Development Roadmap

### Completed

- [x] React frontend
- [x] FastAPI backend
- [x] Official FPL API integration
- [x] Player analytics
- [x] Player comparison
- [x] Historical performance visualization
- [x] Fixture intelligence
- [x] Interactive squad builder
- [x] Custom player rating model
- [x] Squad analytics
- [x] Transfer recommendation engine
- [x] Captaincy recommendation engine
- [x] Backend lineup optimisation

### Planned

- [ ] Historical algorithm backtesting
- [ ] Rating model refinement
- [ ] User registration and authentication
- [ ] PostgreSQL database integration
- [ ] Persistent squad storage
- [ ] Automatic FPL team import
- [ ] Frontend lineup optimisation
- [ ] Production deployment

## Learning Objectives

This project explores practical software engineering concepts, including:

- Full-stack application development
- REST API design and integration
- Data processing and normalization
- Algorithm design and weighted scoring systems
- Backend caching
- Component-based frontend architecture
- Responsive user interface development
- Version control and project documentation

## Data Source

Smart FPL uses publicly accessible data from the official Fantasy Premier League API.

Official platform: https://fantasy.premierleague.com/

## Disclaimer

Smart FPL is an independent educational and portfolio project. It is not affiliated with, endorsed by or sponsored by the Premier League or Fantasy Premier League.

All football-related data, club identities and associated trademarks belong to their respective owners.

The analytics and recommendations are intended to support decision-making and do not guarantee future player performance.

---

**Smart FPL — An independent FPL analytics project.**