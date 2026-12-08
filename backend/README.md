# Smart FPL Backend

FastAPI backend. Run these commands from this `backend/` folder.

```bash
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS / Linux
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

- API: http://127.0.0.1:8000
- Docs: http://127.0.0.1:8000/docs and http://127.0.0.1:8000/redoc

## Lint and format (Ruff)

```bash
ruff check .
ruff format .
```

## Folders (`app/`)

- `api/` - route handlers
- `models/` - SQLAlchemy models (empty for now)
- `schemas/` - Pydantic request/response schemas (empty for now)
- `services/` - business logic (empty for now)
- `database/` - SQLAlchemy/PostgreSQL configuration placeholder
- `config.py` - settings loaded from `.env`
