# Panchayat-Sahayika Backend (Karnataka Edition with AI Chatbot + SQLite3)

import os
import re
import uuid
import json
import sqlite3
import urllib.request
from pathlib import Path
from typing import List, Dict, Any, Optional
from contextlib import asynccontextmanager

import edge_tts
from pydantic import BaseModel
from passlib.context import CryptContext
from jose import JWTError, jwt
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi import (
    FastAPI,
    Request,
    Depends,
    HTTPException,
    UploadFile,
    File,
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates
from fastapi.staticfiles import StaticFiles

# ================== CONFIG ==================

BACKEND_DIR = Path(__file__).resolve().parent
BASE_DIR = BACKEND_DIR.parent  # repo root

SCHEMES_PATH = BASE_DIR / "samaj_kalyan_vibhag_clean_typed.json"
ALT_SCHEMES_PATH = BASE_DIR / "data" / "karnataka_schemes.json"
DATABASE_PATH = BASE_DIR / "panchayat_sahayika.db"

TTS_OUTPUT_DIR = BASE_DIR / "tts_output"
TTS_OUTPUT_DIR.mkdir(exist_ok=True)

SECRET_KEY = os.getenv("JWT_SECRET_KEY", "panchayat-sahayika-karnataka-secret-key")
ALGORITHM = "HS256"

from dotenv import load_dotenv
load_dotenv()

# AI Chatbot Configuration (Set via environment variables or .env)
AI_PROVIDER = os.getenv("AI_PROVIDER", "gemini")  # "gemini" or "openai_compatible"
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
OPENAI_BASE_URL = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")


# ================== DATABASE HELPERS ==================

def get_db():
    """Get a sqlite3 database connection."""
    conn = sqlite3.connect(str(DATABASE_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()


def init_db():
    """Initialize the database tables using built-in sqlite3."""
    conn = sqlite3.connect(str(DATABASE_PATH))
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            full_name TEXT NOT NULL,
            hashed_password TEXT NOT NULL,
            district TEXT,
            block TEXT,
            village_code TEXT,
            age INTEGER,
            gender TEXT,
            interest_tag TEXT,
            disability TEXT,
            occupation TEXT,
            income_bracket TEXT,
            social_category TEXT
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS active_tokens (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL,
            token TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    conn.commit()
    conn.close()


# ================== AUTH HELPERS ==================

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def get_user_by_username(username: str, conn) -> Optional[Dict[str, Any]]:
    cursor = conn.execute("SELECT * FROM users WHERE username = ?", (username,))
    row = cursor.fetchone()
    if row:
        return dict(row)
    return None


def get_current_user(token: str = Depends(oauth2_scheme), conn=Depends(get_db)) -> Dict[str, Any]:
    """Get current user from JWT token."""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: Optional[str] = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
        user = get_user_by_username(username, conn)
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        user_safe = dict(user)
        user_safe.pop("hashed_password", None)
        return user_safe
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")


# ================== SCHEMES LOADER & SEARCH ==================

def load_schemes_data() -> List[Dict[str, Any]]:
    """Load Karnataka schemes data from JSON file."""
    for path in [SCHEMES_PATH, ALT_SCHEMES_PATH]:
        if path.exists():
            try:
                with open(path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    if isinstance(data, list):
                        return data
                    if isinstance(data, dict) and "schemes" in data:
                        return data["schemes"]
            except Exception as e:
                print(f"Error loading {path}: {e}")
    return []


def search_relevant_schemes(query: str, schemes: List[Dict[str, Any]], limit: int = 5) -> List[Dict[str, Any]]:
    """Simple keyword relevance matcher over Karnataka schemes."""
    if not schemes or not query.strip():
        return schemes[:limit]

    q_words = set(query.lower().split())
    scored = []
    for scheme in schemes:
        text_blob = json.dumps(scheme, ensure_ascii=False).lower()
        score = sum(1 for word in q_words if len(word) > 2 and word in text_blob)
        if score > 0:
            scored.append((score, scheme))

    scored.sort(key=lambda x: x[0], reverse=True)
    return [item[1] for item in scored[:limit]] if scored else schemes[:limit]


# ================== TTS HELPER (KANNADA & ENGLISH) ==================

async def generate_tts(text: str, ui_lang: str = "en") -> Optional[str]:
    """Generate MP3 speech in Kannada or Indian English using edge-tts."""
    try:
        clean = re.sub(r"<[^>]+>", " ", text or "").strip()
        clean = re.sub(r"[*#`]", "", clean)
        if not clean:
            return None
        has_kannada = bool(re.search(r"[\u0c80-\u0cff]", clean))
        voice = "kn-IN-SapnaNeural" if (has_kannada or ui_lang == "kn") else "en-IN-NeerjaNeural"
        filename = f"{uuid.uuid4().hex}.mp3"
        await edge_tts.Communicate(clean, voice).save(str(TTS_OUTPUT_DIR / filename))
        return f"/tts/{filename}"
    except Exception as e:
        print("TTS error:", e)
        return None


# ================== AI CHATBOT ENGINE ==================

def generate_ai_reply(
    question: str,
    ui_lang: str,
    history: List[Dict[str, str]],
    matched_schemes: List[Dict[str, Any]],
    user_meta: Optional[Dict[str, Any]] = None,
) -> str:
    """Calls Gemini or OpenAI-compatible API with Karnataka scheme context."""
    lang_instruction = (
        "Respond in clear, natural Kannada (ಕನ್ನಡ) using only pure Kannada words and Kannada script. Never mix in words from any other language."
        if ui_lang == "kn"
        else "Respond in clear, helpful English (with Kannada scheme names where helpful)."
    )

    context_json = json.dumps(matched_schemes, ensure_ascii=False, indent=2)
    user_context = f"User profile: {json.dumps(user_meta, ensure_ascii=False)}" if user_meta else ""

    system_prompt = (
        "You are Panchayat Sahayika (ಪಂಚಾಯತ್ ಸಹಾಯಿಕ), an AI assistant helping rural citizens in Karnataka "
        "discover and apply for Karnataka State and Central Government welfare schemes (like Gruha Lakshmi, "
        "Anna Bhagya, Yuva Nidhi, Shakti, Gruha Jyothi, Raitha Shakti, Basava Vasati, Sandhya Suraksha, Vidyasiri, "
        "AB-ArK, MGNREGA, Bhoomi, and E-Swathu). "
        f"{lang_instruction}\n"
        "Use the scheme records provided below to answer accurately with eligibility, benefits, required documents, "
        "and application steps (such as Seva Sindhu, Grama One, Bapuji Seva Kendra, Nadakacheri, or Gram Panchayat). "
        f"{user_context}\n\n"
        f"Relevant Karnataka Scheme Records:\n{context_json}"
    )

    # 1. Google Gemini REST API (Zero extra SDK dependencies required)
    if AI_PROVIDER == "gemini" and GEMINI_API_KEY:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent?key={GEMINI_API_KEY}"
        contents = []
        for msg in history[-8:]:
            role = "model" if msg.get("role") == "assistant" else "user"
            contents.append({"role": role, "parts": [{"text": msg.get("content", "")}]})
        contents.append({"role": "user", "parts": [{"text": question}]})

        payload = {
            "system_instruction": {"parts": [{"text": system_prompt}]},
            "contents": contents,
            "generationConfig": {"temperature": 0.2},
        }
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=25) as resp:
            result = json.loads(resp.read().decode("utf-8"))
            return result["candidates"][0]["content"]["parts"][0]["text"]

    # 2. OpenAI / Groq / OpenRouter Compatible Endpoint
    if OPENAI_API_KEY:
        url = f"{OPENAI_BASE_URL.rstrip('/')}/chat/completions"
        messages = [{"role": "system", "content": system_prompt}]
        for msg in history[-8:]:
            messages.append({"role": msg.get("role", "user"), "content": msg.get("content", "")})
        messages.append({"role": "user", "content": question})

        payload = {
            "model": OPENAI_MODEL,
            "messages": messages,
            "temperature": 0.2,
        }
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {OPENAI_API_KEY}",
            },
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=25) as resp:
            result = json.loads(resp.read().decode("utf-8"))
            return result["choices"][0]["message"]["content"]

    # 3. Local Fallback (When no API key is configured yet)
    if matched_schemes:
        lines = ["Here are matching Karnataka Government schemes (set GEMINI_API_KEY for full AI responses):\n"]
        for s in matched_schemes[:3]:
            name = s.get("scheme_name_en") or s.get("scheme_name") or s.get("title") or "Scheme"
            kn = s.get("scheme_name_kn", "")
            benefits = s.get("benefits") or s.get("description") or ""
            lines.append(f"• {name} {f'({kn})' if kn else ''}: {benefits}")
        return "\n".join(lines)

    return "Please set GEMINI_API_KEY or OPENAI_API_KEY in your environment to enable AI answers, or visit your nearest Grama One / Gram Panchayat office."


# ================== FASTAPI APP INITIALIZATION ==================

@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="Panchayat Sahayika - Karnataka", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/tts", StaticFiles(directory=str(TTS_OUTPUT_DIR)), name="tts")

templates_dir = BACKEND_DIR / "templates"
static_dir = BACKEND_DIR / "static"
templates = Jinja2Templates(directory=str(templates_dir)) if templates_dir.exists() else None
if static_dir.exists():
    app.mount("/static", StaticFiles(directory=str(static_dir)), name="static")


# ================== FRONTEND & HEALTH ROUTES ==================

@app.get("/", response_class=HTMLResponse)
def read_root(request: Request):
    if templates and (templates_dir / "index.html").exists():
        return templates.TemplateResponse("index.html", {"request": request})
    return HTMLResponse("<h1>Panchayat Sahayika Karnataka Backend is Running</h1><p>Visit <a href='/docs'>/docs</a> to test API endpoints.</p>")


@app.get("/health")
def health():
    schemes = load_schemes_data()
    return {
        "status": "ok",
        "state": "Karnataka",
        "loaded_schemes_count": len(schemes),
        "ai_configured": bool(GEMINI_API_KEY or OPENAI_API_KEY),
    }


@app.get("/schemes")
def list_schemes(q: Optional[str] = None):
    schemes = load_schemes_data()
    if q:
        return {"schemes": search_relevant_schemes(q, schemes, limit=20)}
    return {"schemes": schemes}


# ================== AUTH ROUTES ==================

@app.post("/auth/register", response_model=dict)
def register(user_in: dict, conn=Depends(get_db)):
    """Register a new user."""
    if not user_in.get("username") or not user_in.get("password"):
        raise HTTPException(status_code=400, detail="Username and password are required")

    existing = get_user_by_username(user_in["username"], conn)
    if existing:
        raise HTTPException(status_code=400, detail="Username already registered")

    user = {
        "username": user_in["username"],
        "full_name": user_in.get("full_name", user_in["username"]),
        "hashed_password": get_password_hash(user_in["password"]),
        "district": user_in.get("district"),
        "block": user_in.get("block"),  # Taluk
        "village_code": user_in.get("village_code"),
        "age": user_in.get("age"),
        "gender": user_in.get("gender"),
        "interest_tag": user_in.get("interest_tag"),
        "disability": user_in.get("disability"),
        "occupation": user_in.get("occupation"),
        "income_bracket": user_in.get("income_bracket"),
        "social_category": user_in.get("social_category"),
    }

    cursor = conn.execute(
        """
        INSERT INTO users (username, full_name, hashed_password, district, block, village_code, age, gender, interest_tag, disability, occupation, income_bracket, social_category)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            user["username"],
            user["full_name"],
            user["hashed_password"],
            user["district"],
            user["block"],
            user["village_code"],
            user["age"],
            user["gender"],
            user["interest_tag"],
            user["disability"],
            user["occupation"],
            user["income_bracket"],
            user["social_category"],
        ),
    )
    conn.commit()

    user_response = dict(user)
    user_response.pop("hashed_password", None)
    user_response["id"] = cursor.lastrowid
    return user_response


@app.post("/auth/login", response_model=dict)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    conn=Depends(get_db),
):
    user = get_user_by_username(form_data.username, conn)
    if not user or not verify_password(form_data.password, user["hashed_password"]):
        raise HTTPException(status_code=400, detail="Incorrect username or password")

    token = create_access_token({"sub": user["username"]})
    return {"access_token": token, "token_type": "bearer"}


@app.get("/me", response_model=dict)
def read_me(current_user: dict = Depends(get_current_user)):
    return current_user


@app.put("/me", response_model=dict)
def update_me(
    user_update: dict,
    current_user: dict = Depends(get_current_user),
    conn=Depends(get_db),
):
    for field, value in user_update.items():
        if value is not None and field != "hashed_password":
            current_user[field] = value

    conn.execute(
        """
        UPDATE users SET district = ?, block = ?, village_code = ?, age = ?, gender = ?,
            interest_tag = ?, disability = ?, occupation = ?, income_bracket = ?, social_category = ?
        WHERE username = ?
        """,
        (
            current_user.get("district"),
            current_user.get("block"),
            current_user.get("village_code"),
            current_user.get("age"),
            current_user.get("gender"),
            current_user.get("interest_tag"),
            current_user.get("disability"),
            current_user.get("occupation"),
            current_user.get("income_bracket"),
            current_user.get("social_category"),
            current_user["username"],
        ),
    )
    conn.commit()
    return current_user


# ================== CHATBOT / ASK MODELS & ROUTES ==================

class AskRequest(BaseModel):
    question: str
    ui_lang: str = "en"
    mode: str = "docs"
    history: List[Dict[str, str]] = []
    user_meta: Optional[Dict[str, Any]] = None


class AskResponse(BaseModel):
    response: str
    sources: List[Dict[str, Any]] = []
    audio_url: Optional[str] = None


@app.post("/ask", response_model=AskResponse)
async def ask(req: AskRequest):
    question = req.question.strip()
    if not question:
        return AskResponse(response="Please provide a question.", sources=[], audio_url=None)

    all_schemes = load_schemes_data()
    matched = search_relevant_schemes(question, all_schemes, limit=5)

    try:
        reply = generate_ai_reply(
            question=question,
            ui_lang=req.ui_lang,
            history=req.history,
            matched_schemes=matched,
            user_meta=req.user_meta,
        )
    except Exception as e:
        reply = f"AI service error: {str(e)}. Please check your API key configuration."

    audio_url = await generate_tts(reply, req.ui_lang)
    return AskResponse(response=reply, sources=matched, audio_url=audio_url)


@app.post("/voice/ask")
async def voice_ask(audio: UploadFile = File(...)):
    return {
        "question_text": "Voice input received",
        "answer_html": "<p>Audio transcription is currently disabled. Please type your question in English or Kannada.</p>",
        "audio_url": None,
        "sources": [],
    }


if __name__ == "__main__":
    import uvicorn
    init_db()
    uvicorn.run(app, host="0.0.0.0", port=8000)