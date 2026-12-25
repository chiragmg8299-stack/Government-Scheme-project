# Namma Yojana Backend (Karnataka Edition with AI Chatbot + SQLite3)

import os
import re
import uuid
import json
import time
import secrets
import sqlite3
import smtplib
import urllib.request
from email.message import EmailMessage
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
from dotenv import load_dotenv

load_dotenv()

# ================== CONFIG ==================

BACKEND_DIR = Path(__file__).resolve().parent
BASE_DIR = BACKEND_DIR.parent  # repo root

SCHEMES_PATH = BACKEND_DIR / "samaj_kalyan_vibhag_clean_typed.json"
ALT_SCHEMES_PATH = BASE_DIR / "data" / "karnataka_schemes.json"
DATABASE_PATH = BASE_DIR / "namma_yojana.db"

TTS_OUTPUT_DIR = BASE_DIR / "tts_output"
TTS_OUTPUT_DIR.mkdir(exist_ok=True)

SECRET_KEY = os.getenv("JWT_SECRET_KEY", "namma-yojana-karnataka-secret-key")
ALGORITHM = "HS256"

# AI Chatbot Configuration (Set via environment variables or .env)
AI_PROVIDER = os.getenv("AI_PROVIDER", "gemini")  # "gemini" or "openai_compatible"
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
OPENAI_BASE_URL = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

# Free Email Configuration:
# 1) Google Apps Script HTTPS Relay (Recommended for Render free tier - port 443)
GAS_EMAIL_URL = os.getenv("GAS_EMAIL_URL", "").strip()
GAS_EMAIL_SECRET = os.getenv("GAS_EMAIL_SECRET", "").strip()

# 2) Gmail App Password SMTP (Fallback for local dev)
SMTP_EMAIL = os.getenv("SMTP_EMAIL", "")
SMTP_APP_PASSWORD = os.getenv("SMTP_APP_PASSWORD", "")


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
    """Initialize the database tables, auto-migrate missing columns, and trim existing usernames/emails."""
    conn = sqlite3.connect(str(DATABASE_PATH))
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            full_name TEXT NOT NULL,
            email TEXT UNIQUE,
            phone TEXT,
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

    # Auto-migrate existing DBs created before email & phone were added
    existing_cols = {row[1] for row in cursor.execute("PRAGMA table_info(users)").fetchall()}
    if "email" not in existing_cols:
        cursor.execute("ALTER TABLE users ADD COLUMN email TEXT")
    if "phone" not in existing_cols:
        cursor.execute("ALTER TABLE users ADD COLUMN phone TEXT")

    # Trim leading/trailing spaces on usernames (preserving case) and normalize emails
    cursor.execute("UPDATE users SET username = TRIM(username) WHERE username IS NOT NULL")
    cursor.execute("UPDATE users SET email = LOWER(TRIM(email)) WHERE email IS NOT NULL")

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS active_tokens (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL,
            token TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS password_resets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL,
            token TEXT NOT NULL,
            expires_at REAL NOT NULL
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS email_verifications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL,
            new_email TEXT NOT NULL,
            token TEXT NOT NULL,
            expires_at REAL NOT NULL
        )
    """)

    conn.commit()
    conn.close()


# ================== EMAIL HELPER ==================

def send_reset_email(to_email: str, token: str, subject: str = "Namma Yojana - Password Reset Code") -> bool:
    """
    Send 6-digit verification/reset code.
    Uses Google Apps Script HTTPS relay first (works on Render free tier),
    falling back to Gmail SMTP if GAS_EMAIL_URL is not configured.
    Returns True if sent, False if no email method is configured.
    """
    body_text = (
        f"Your Namma Yojana verification code is: {token}\n\n"
        "This code will expire in 10 minutes. If you did not request this, you can ignore this email."
    )

    # 1. Google Apps Script HTTPS Relay (Port 443 - works on Render free tier)
    if GAS_EMAIL_URL and GAS_EMAIL_SECRET:
        payload = {
            "secret": GAS_EMAIL_SECRET,
            "to": to_email,
            "subject": subject,
            "body": body_text,
        }
        req = urllib.request.Request(
            GAS_EMAIL_URL,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=20) as resp:
            raw = resp.read().decode("utf-8")
            result = json.loads(raw)
            if not result.get("ok"):
                raise RuntimeError(f"Google Apps Script error: {result.get('error', raw)}")
        return True

    # 2. Gmail SMTP Fallback (Local dev)
    if SMTP_EMAIL and SMTP_APP_PASSWORD:
        msg = EmailMessage()
        msg["Subject"] = subject
        msg["From"] = SMTP_EMAIL
        msg["To"] = to_email
        msg.set_content(body_text)

        with smtplib.SMTP_SSL("smtp.gmail.com", 465) as smtp:
            smtp.login(SMTP_EMAIL, SMTP_APP_PASSWORD)
            smtp.send_message(msg)
        return True

    return False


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
    cursor = conn.execute(
        "SELECT * FROM users WHERE TRIM(username) = ?",
        (username.strip(),),
    )
    row = cursor.fetchone()
    return dict(row) if row else None


def get_user_by_email(email: str, conn) -> Optional[Dict[str, Any]]:
    cursor = conn.execute(
        "SELECT * FROM users WHERE LOWER(TRIM(email)) = ?",
        (email.strip().lower(),),
    )
    row = cursor.fetchone()
    return dict(row) if row else None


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
        "You are Namma Yojana (ಪಂಚಾಯತ್ ಸಹಾಯಿಕ), an AI assistant helping rural citizens in Karnataka "
        "discover and apply for Karnataka State and Central Government welfare schemes (like Gruha Lakshmi, "
        "Anna Bhagya, Yuva Nidhi, Shakti, Gruha Jyothi, Raitha Shakti, Basava Vasati, Sandhya Suraksha, Vidyasiri, "
        "AB-ArK, MGNREGA, Bhoomi, and E-Swathu). "
        f"{lang_instruction}\n"
        "Use the scheme records provided below to answer accurately with eligibility, benefits, required documents, "
        "and application steps (such as Seva Sindhu, Grama One, Bapuji Seva Kendra, Nadakacheri, or Gram Panchayat). "
        f"{user_context}\n\n"
        f"Relevant Karnataka Scheme Records:\n{context_json}"
    )

    # 1. Google Gemini REST API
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
            name = s.get("name_en") or s.get("scheme_name_en") or s.get("title") or "Scheme"
            kn = s.get("name_kn") or s.get("scheme_name_kn") or ""
            benefits = s.get("benefits") or s.get("description") or ""
            lines.append(f"• {name} {f'({kn})' if kn else ''}: {benefits}")
        return "\n".join(lines)

    return "Please set GEMINI_API_KEY or OPENAI_API_KEY in your environment to enable AI answers, or visit your nearest Grama One / Gram Panchayat office."


# ================== FASTAPI APP INITIALIZATION ==================

@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="Namma Yojana - Karnataka", lifespan=lifespan)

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
    return HTMLResponse("<h1>Namma Yojana Karnataka Backend is Running</h1><p>Visit <a href='/docs'>/docs</a> to test API endpoints.</p>")


@app.get("/health")
def health():
    schemes = load_schemes_data()
    return {
        "status": "ok",
        "state": "Karnataka",
        "loaded_schemes_count": len(schemes),
        "ai_configured": bool(GEMINI_API_KEY or OPENAI_API_KEY),
        "email_configured": bool((GAS_EMAIL_URL and GAS_EMAIL_SECRET) or (SMTP_EMAIL and SMTP_APP_PASSWORD)),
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
    """Register a new user with mandatory email and optional 10-digit phone number."""
    username = (user_in.get("username") or "").strip()
    password = user_in.get("password") or ""
    email = (user_in.get("email") or "").strip().lower()
    phone = (user_in.get("phone") or "").strip() or None

    if not username or not password or not email:
        raise HTTPException(status_code=400, detail="Username, email, and password are required")

    if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email):
        raise HTTPException(status_code=400, detail="Please enter a valid email address")

    if phone and (not phone.isdigit() or len(phone) != 10):
        raise HTTPException(status_code=400, detail="Phone number must be 10 digits")

    if get_user_by_username(username, conn):
        raise HTTPException(status_code=400, detail="Username already registered")

    if get_user_by_email(email, conn):
        raise HTTPException(status_code=400, detail="Email already registered")

    user = {
        "username": username,
        "full_name": (user_in.get("full_name") or username).strip(),
        "email": email,
        "phone": phone,
        "hashed_password": get_password_hash(password),
        "district": user_in.get("district"),
        "block": user_in.get("block"),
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
        INSERT INTO users (
            username, full_name, email, phone, hashed_password,
            district, block, village_code, age, gender,
            interest_tag, disability, occupation, income_bracket, social_category
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            user["username"],
            user["full_name"],
            user["email"],
            user["phone"],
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
    ident = form_data.username.strip()
    user = get_user_by_username(ident, conn) or get_user_by_email(ident.lower(), conn)
    if not user or not verify_password(form_data.password, user["hashed_password"]):
        raise HTTPException(status_code=400, detail="Incorrect username or password")

    token = create_access_token({"sub": user["username"]})
    return {"access_token": token, "token_type": "bearer"}


# ================== FORGOT / RESET PASSWORD ROUTES ==================

class ForgotPasswordRequest(BaseModel):
    identifier: str  # username or email


class ResetPasswordRequest(BaseModel):
    identifier: str  # username or email
    token: str
    new_password: str


@app.post("/auth/forgot-password", response_model=dict)
def forgot_password(payload: ForgotPasswordRequest, conn=Depends(get_db)):
    ident = payload.identifier.strip()
    if not ident:
        raise HTTPException(status_code=400, detail="Username or email is required")

    user = get_user_by_email(ident.lower(), conn) or get_user_by_username(ident, conn)
    if not user:
        raise HTTPException(status_code=404, detail="No account found with that username or email")

    target_email = user.get("email")
    if not target_email:
        raise HTTPException(
            status_code=400,
            detail="No email is linked to this account. Please add an email in Edit Profile first.",
        )

    token = f"{secrets.randbelow(1000000):06d}"
    expires_at = time.time() + 600  # 10 minutes

    conn.execute("DELETE FROM password_resets WHERE username = ?", (user["username"],))
    conn.execute(
        "INSERT INTO password_resets (username, token, expires_at) VALUES (?, ?, ?)",
        (user["username"], token, expires_at),
    )
    conn.commit()

    try:
        email_sent = send_reset_email(target_email, token)
    except Exception as e:
        print("Email send error:", e)
        raise HTTPException(status_code=500, detail="Failed to send reset email")

    if not email_sent:
        raise HTTPException(
            status_code=500,
            detail="Email service is not configured. Set GAS_EMAIL_URL and GAS_EMAIL_SECRET (or SMTP_EMAIL and SMTP_APP_PASSWORD).",
        )

    return {
        "message": "Reset code sent to your email.",
        "email_sent": True,
    }


@app.post("/auth/reset-password", response_model=dict)
def reset_password(payload: ResetPasswordRequest, conn=Depends(get_db)):
    ident = payload.identifier.strip()
    user = get_user_by_email(ident.lower(), conn) or get_user_by_username(ident, conn)
    if not user:
        raise HTTPException(status_code=404, detail="Account not found")

    row = conn.execute(
        "SELECT token, expires_at FROM password_resets WHERE username = ?",
        (user["username"],),
    ).fetchone()

    if not row or row["token"] != payload.token.strip():
        raise HTTPException(status_code=400, detail="Invalid reset code")

    if time.time() > row["expires_at"]:
        conn.execute("DELETE FROM password_resets WHERE username = ?", (user["username"],))
        conn.commit()
        raise HTTPException(status_code=400, detail="Reset code has expired")

    new_hash = get_password_hash(payload.new_password)
    conn.execute(
        "UPDATE users SET hashed_password = ? WHERE username = ?",
        (new_hash, user["username"]),
    )
    conn.execute("DELETE FROM password_resets WHERE username = ?", (user["username"],))
    conn.commit()
    return {"message": "Password updated successfully"}


# ================== PROFILE & EMAIL OTP ROUTES ==================

class EmailChangeRequest(BaseModel):
    new_email: str


class EmailChangeConfirm(BaseModel):
    new_email: str
    token: str


@app.get("/me", response_model=dict)
def read_me(current_user: dict = Depends(get_current_user)):
    return current_user


@app.put("/me", response_model=dict)
def update_me(
    user_update: dict,
    current_user: dict = Depends(get_current_user),
    conn=Depends(get_db),
):
    if "email" in user_update:
        raw_email = (user_update.get("email") or "").strip().lower()
        current_email = (current_user.get("email") or "").strip().lower()
        if raw_email != current_email:
            raise HTTPException(
                status_code=400,
                detail="Please verify your new email with an OTP before changing it.",
            )

    if "phone" in user_update:
        raw_phone = str(user_update.get("phone") or "").strip()
        if raw_phone:
            if not raw_phone.isdigit() or len(raw_phone) != 10:
                raise HTTPException(status_code=400, detail="Phone number must be 10 digits")
            current_user["phone"] = raw_phone
        else:
            current_user["phone"] = None

    for field, value in user_update.items():
        if value is not None and field not in ("hashed_password", "username", "id", "email", "phone"):
            current_user[field] = value

    conn.execute(
        """
        UPDATE users SET full_name = ?, email = ?, phone = ?, district = ?, block = ?, village_code = ?,
            age = ?, gender = ?, interest_tag = ?, disability = ?, occupation = ?, income_bracket = ?, social_category = ?
        WHERE username = ?
        """,
        (
            current_user.get("full_name"),
            current_user.get("email"),
            current_user.get("phone"),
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


@app.post("/me/email/request-otp", response_model=dict)
def request_email_change_otp(
    payload: EmailChangeRequest,
    current_user: dict = Depends(get_current_user),
    conn=Depends(get_db),
):
    new_email = payload.new_email.strip().lower()
    if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", new_email):
        raise HTTPException(status_code=400, detail="Please enter a valid email address")

    if new_email == (current_user.get("email") or "").strip().lower():
        raise HTTPException(status_code=400, detail="This is already your current email")

    existing = get_user_by_email(new_email, conn)
    if existing and existing["username"] != current_user["username"]:
        raise HTTPException(status_code=400, detail="Email is already in use by another account")

    token = f"{secrets.randbelow(1000000):06d}"
    expires_at = time.time() + 600  # 10 minutes

    conn.execute("DELETE FROM email_verifications WHERE username = ?", (current_user["username"],))
    conn.execute(
        "INSERT INTO email_verifications (username, new_email, token, expires_at) VALUES (?, ?, ?, ?)",
        (current_user["username"], new_email, token, expires_at),
    )
    conn.commit()

    try:
        email_sent = send_reset_email(new_email, token, subject="Namma Yojana - Email Verification Code")
    except Exception as e:
        print("Email OTP send error:", e)
        raise HTTPException(status_code=500, detail="Failed to send verification code")

    if not email_sent:
        raise HTTPException(
            status_code=500,
            detail="Email service is not configured. Set GAS_EMAIL_URL and GAS_EMAIL_SECRET (or SMTP_EMAIL and SMTP_APP_PASSWORD).",
        )

    return {"message": f"Verification code sent to {new_email}"}


@app.post("/me/email/confirm", response_model=dict)
def confirm_email_change(
    payload: EmailChangeConfirm,
    current_user: dict = Depends(get_current_user),
    conn=Depends(get_db),
):
    new_email = payload.new_email.strip().lower()
    row = conn.execute(
        "SELECT new_email, token, expires_at FROM email_verifications WHERE username = ?",
        (current_user["username"],),
    ).fetchone()

    if not row or row["new_email"] != new_email or row["token"] != payload.token.strip():
        raise HTTPException(status_code=400, detail="Invalid verification code")

    if time.time() > row["expires_at"]:
        conn.execute("DELETE FROM email_verifications WHERE username = ?", (current_user["username"],))
        conn.commit()
        raise HTTPException(status_code=400, detail="Verification code has expired")

    conn.execute(
        "UPDATE users SET email = ? WHERE username = ?",
        (new_email, current_user["username"]),
    )
    conn.execute("DELETE FROM email_verifications WHERE username = ?", (current_user["username"],))
    conn.commit()

    current_user["email"] = new_email
    return {"message": "Email updated successfully", "user": current_user}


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