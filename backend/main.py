import os
import psycopg
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from psycopg.rows import dict_row
from pydantic import BaseModel, Field, field_validator

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)


class MessageCreate(BaseModel):
    sender: str = Field(max_length=50)
    content: str

    @field_validator("sender", "content")
    @classmethod
    def must_not_be_blank(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Il campo non può essere vuoto")
        return cleaned

#get /health
@app.get("/health")
def health():
    with psycopg.connect(DATABASE_URL) as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT 1;")
            result = cur.fetchone()
    return {"status": "ok", "db": result[0]}

#get /messages
@app.get("/messages")
def get_messages():
    with psycopg.connect(DATABASE_URL, row_factory=dict_row) as conn:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT id, sender, content, created_at FROM messages ORDER BY created_at ASC, id ASC;"
            )
            return cur.fetchall()

#post /messages
@app.post("/messages", status_code=201)
def create_message(payload: MessageCreate):
    with psycopg.connect(DATABASE_URL, row_factory=dict_row) as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO messages (sender, content)
                VALUES (%s, %s)
                RETURNING id, sender, content, created_at;
                """,
                (payload.sender, payload.content),
            )
            return cur.fetchone()