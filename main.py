"""
Root-level entrypoint for the FastAPI app.

This allows running:
  uvicorn main:app --reload --port 8000

while keeping the actual implementation in:
  backend/main.py
"""
from backend.main import app

__all__ = ["app"]
