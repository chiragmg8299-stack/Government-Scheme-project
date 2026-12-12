#  **Panchayat-Sahayika (AI-Powered Rural Governance Assistant - Karnataka)**

A multilingual (English + Kannada) AI assistant designed for rural development governance, enabling Gram Panchayats to access Karnataka state government scheme information, analyze village deficits, retrieve government documents, and generate actionable development insights using **FastAPI**, **Qdrant Vector DB**, **Neo4j Knowledge Graph**, **LLMs**, and a modern **React + Tailwind** frontend.

**Demo Video:** [https://youtu.be/SvaaQusU9nU?si=S9WfEV2PBO07HTdO](https://youtu.be/SvaaQusU9nU?si=S9WfEV2PBO07HTdO)

<img width="1366" height="619" alt="image" src="https://github.com/user-attachments/assets/0699ca21-c6e9-4714-a9f1-aa701164a9de" />

---

# **Table of Contents**

1. [Overview](#overview)
2. [Features](#features)
3. [Folder Structure](#folder-structure)
4. [How to Run Locally](#how-to-run-locally)
5. [Architecture & Design Decisions](#architecture--design-decisions)
6. [Data Sources & Preprocessing](#data-sources--preprocessing)
7. [RAG + Knowledge Graph Pipeline](#rag--knowledge-graph-pipeline)
8. [LLM Reasoning Flow](#llm-reasoning-flow)
9. [Challenges & Trade-Offs](#challenges--trade-offs)

---

# **Overview**

Panchayat-Sahayika is an **AI-powered digital assistant** designed specifically for **rural governance in Karnataka**, helping Gram Panchayat officials, government workers, and citizens to:

* Understand development deficits
* Discover Karnataka state government schemes
* Ask questions about rural indicators
* Receive data-driven recommendations
* Access extended insights using RAG + LLM reasoning

The system integrates:

* **FastAPI backend**
* **Qdrant vector embeddings** for semantic search
* **LLMs (Groq / OpenAI)** for query interpretation
* **Karnataka Government scheme datasets**
* **React + Tailwind frontend** for clean interaction

Real-world application:

We tested the prototype in **Bengaluru rural gram panchayats** with **Gram Panchayat officials**, gathering real on-ground feedback about water issues, connectivity problems, and village priorities. Schemes referenced include Gruha Lakshmi, Anna Bhagya, Yuva Nidhi, Shakti, Gruha Jyothi, and others from the Karnataka government 2025 portfolio.

---

# **Features**

### 🔹 **Multilingual Query Support**

Ask in English or Kannada → system automatically interprets meaning. Both `en` and `kn` language fields supported in scheme data.

### 🔹 **Data-Driven Rural Insights**

System analyzes infrastructure deficits (roads, water, health, education).

### 🔹 **Government Scheme Retrieval**

Users can ask:

> "Bengaluru grameenakke paani yojana kelasa hogalu?"

### 🔹 **Qdrant-Powered Semantic Search**

Retrieves relevant paragraphs, government documents, schemes, and datasets.

### 🔹 **Knowledge Graph Reasoning**

Graph nodes:

* Development Themes
* Government Schemes
* Panchayat Needs
* Infrastructure deficits

Relationships enrich LLM outputs.

### 🔹 **Real-Time AI Responses**

LLM synthesizes scheme suggestions, cluster insights, and action strategies.

### 🔹 **Frontend With Clean UI**

Built with React + Tailwind for lightweight rural-friendly UX.

---

#  **Folder Structure**

```
Panchayat-Sahayika/

├── backend/
│   ├── data/                     # Scheme texts, rural indicators, reference docs
│   ├── qdrant_data/              # Preprocessed embeddings or vector payloads
│   ├── services/                 # RAG, embeddings, KG, query handlers
│   ├── utils/                    # Helper functions, preprocessors
│   ├── app.py                    # FastAPI entry (Karnataka schemes)
│   ├── requirements.txt
│   └── backend/main.py removed (Uttarakhand training finder)

├── public/

├── src/
│   ├── components/               # Chat UI, cards, loaders
│   ├── pages/                    # Main dashboard, chat page
│   ├── styles/                   # Tailwind configs
│   └── utils/                    # Frontend helpers

├── index.html
├── package.json
├── tailwind.config.js
└── README.md
```

---

# **How to Run Locally**

---

## **1️⃣ Backend Setup**

### Install dependencies

```bash
cd backend
pip install -r requirements.txt
```

### Environment Variables

Create `.env`:

```
# --- Qdrant Vector DB ---
QDRANT_URL=your_qdrant_url
QDRANT_API_KEY=your_qdrant_key
EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2

# --- LLM Keys ---
GROQ_API_KEY=your_groq_api
OPENAI_API_KEY=your_openai_api

# --- (Optional) Model Settings ---
MODEL_NAME=llama-3-8b
TEMPERATURE=0.2
```

### Run Backend

```bash
uvicorn app:app --reload
```

---

## **2️⃣ Frontend Setup**

```bash
cd frontend
npm install
npm run dev
```

Set `.env`:

```
VITE_API_BASE_URL=http://127.0.0.1:8000
```

App opens at:

```
http://localhost:5173
```

---

# **Architecture & Design Decisions**

### ✔ **FastAPI**

Lightweight, modular, async-ready.

### ✔ **Qdrant Vector Search**

To store embeddings for:

* schemes
* documents
* development indicators

### ✔ **Neo4j Knowledge Graph**

Captures structured relationships between:

* Themes
* Schemes
* Infrastructure deficits
* Gram Panchayat needs

### ✔ **Karnataka Scheme Data Integration**

Uses `public/samaj_kalyan_vibhag_clean_typed.json` to serve ~6 flagship Karnataka schemes including Gruha Lakshmi, Anna Bhagya, Yuva Nidhi, Shakti, Gruha Jyothi, and others from the Karnataka Government 2025 portfolio.

### ✔ **LLM Reasoning Layer**

Groq → Fast inference
OpenAI → fallback + improved quality

---

# 🔷 **Mermaid System Diagram**

```mermaid
flowchart TD

A[User Query<br>English/Kannada] --> B[Frontend Chat UI]

B --> C[FastAPI Backend]

C --> D[Preprocessing<br>Language Detection, Normalization]

D --> E[Qdrant Semantic Search]

D --> F[Neo4j Knowledge Graph]

H --> I[LLM Reasoning Layer<br>Groq / OpenAI]

I --> B
```

---

# **Data Sources & Preprocessing**

### **1. Karnataka Government Schemes Dataset**

File: `public/samaj_kalyan_vibhag_clean_typed.json`

Contains ~6 flagship Karnataka schemes with fields: `type`, `name_hi`, `name_en`, `category`, `description_hi`, `description_en`, `department`, `eligibility`, `benefit`, `apply_process`, `language [en/kn]`, `source`, `apply_link`, `type_hi`, `type_reason`.

Flagship schemes include:

* **Gruha Lakshmi** - Financial assistance to women heads of families
* **Anna Bhagya** - Free rice distribution to BPL families
* **Yuva Nidhi** - Unemployment allowance for graduates/diploma holders
* **Shakti** - Women's safety and self-respect initiative
* **Gruha Jyothi** - Free electricity up to 200 units
* **Raitha Shakti** - Agricultural support
* **Basava Vasati** - Housing scheme
* **Sandhya Suraksha** - Widow pension
* **Vidyasiri** - Education assistance
* **AB-ArK** - Anna Bhagya plus ration card
* **MGNREGA** - Rural employment guarantee
* **Bhoomi** - Land records
* **E-Swathu** - Transport services

Source: "Karnataka Government 2025"

### **2. Preprocessing Steps**

* Text cleaning
* Stopword handling
* Semantic chunking
* Embedding generation
* KG node + edge creation

---

# **RAG Pipeline**

### **1. Query Understanding**

* Detect language (English/Kannada)
* Identify keywords (water, roads, health, education)

### **2. Semantic Retrieval (Qdrant)**

Returns top N relevant chunks.

### **3. LLM Synthesis**

LLM merges:

* semantic context
* graph knowledge
* scheme details

To generate a final actionable recommendation.

Example:

> "Bengaluru grameenakke paani ki dikkat hudgide. Kya sujhavu hudgide?"

LLM Output includes:

* identified deficits
* related schemes like Gruha Jyothi, Anna Bhagya
* local insights
* actionable steps

---

# **LLM Reasoning Flow**

```text
User Query → Parse Intent → Retrieve Relevant Schemes → Expand using Knowledge Graph → LLM synthesis → Final Recommendation
```

Example:

> "Bengaluru grameenakke paani yojana kelasa hogalu?"

LLM Output includes:

* identified deficits from analysis
* related schemes with eligibility and benefits
* application process via Seva Sindhu, Grama One, Bapuji Seva Kendra, Nadakacheri, or Gram Panchayat
* required documents
* actionable steps

---

# **Challenges & Trade-Offs**

### **1. Limited rural datasets available**

Solution: Hand-curated Karnataka government schemes dataset with multilingual support.

### **2. Qdrant memory constraints**

Trade-off: Store compact MiniLM embeddings.

### **3. Neo4j sync delays**

Trade-off: Skip KG rebuild on every startup to save memory.

### **4. English and Kannada queries vary widely**

Trade-off: Simple rules + embeddings instead of a dedicated NLU model.

### **5. Edge cases in village names**

Solution: fuzzy matching + manual correction list.

---

# **Scheme Data Format**

Each scheme record has the following fields:

| Field | Type | Description |
|-------|------|-------------|
| `type` | string | Scheme category/type |
| `name_hi` | string | Scheme name in Hindi (devanagari) |
| `name_en` | string | Scheme name in English |
| `category` | string | Scheme category (welfare, agriculture, housing, etc.) |
| `description_hi` | string | Description in Hindi |
| `description_en` | string | Description in English |
| `department` | string | Implementing department |
| `eligibility` | string | Eligibility criteria |
| `benefit` | string | Benefit amount/type |
| `apply_process` | string | Application process steps |
| `language` | array[string] | Language tags, e.g., `["en"]` or `["en", "kn"]` |
| `source` | string | Source of the scheme data, e.g., "Karnataka Government 2025" |
| `apply_link` | string | URL to apply (e.g., sevasindhu.karnataka.gov.in) |
| `type_hi` | string | Type name in Hindi |
| `type_reason` | string | Type reason/category explanation |

Both English and Kannada (`kn`) language support is built-in. Scheme names and descriptions are provided in both languages where available.

---

# **Karnataka Districts & Talukas (for reference)**

Districts: Bengaluru Urban, Bengaluru Rural, Mysuru, Belagavi, Kalaburagi, Hubballi-Dharwad, Mangaluru, Vijayapura, Tumakuru, Chikkaballapur, Shivamogga, Davanagere, Kalaburagi, Chamarajanagar, Uttar Kannada, Kolar, Kodagu, Mandya, Ramnagara, Hassan, Dakshina Kannada

Talukas: Varies by district (e.g., Bengaluru North, Bengaluru South, Mysuru taluk, Belagavi taluk, etc.)

Application endpoints support filtering by district and taluk, and the frontend dynamically populates these from the Karnataka dataset.

---

# **Available API Endpoints (Karnataka)**

| Endpoint | Description |
|----------|-------------|
| `GET /health` | Returns status, state=Karnataka, scheme count, AI configured |
| `GET /schemes` | List all Karnataka schemes, optional `q` query param for search |
| `POST /ask` | Ask a question, gets AI reply with matching Karnataka schemes as context |
| `POST /voice/ask` | Voice input (currently disabled, type instead) |
| `POST /auth/register` | Register a new user |
| `POST /auth/login` | Login to get JWT token |
| `GET /me` | Get current user profile |
| `PUT /me` | Update user profile (district, block/taluk, village, etc.) |

User profile fields: district, block (taluk), village_code, age, gender, interest_tag, disability, occupation, income_bracket, social_category.

---

# **Frontend Features**

* Language toggle: English ↔ Kannada
* Scheme search and filter by category/district/taluk
* Scheme cards with name, category, benefit, and source pill
* Chat interface with AI-powered scheme recommendations
* Application process guidance via Seva Sindhu, Grama One, Bapuji Seva Kendra, Nadakacheri, Gram Panchayat
* Sample prompts in the chat: "What schemes am I eligible for?", "Tell me about Gruha Lakshmi", "How to apply for Anna Bhagya in Kannada"

---

# **Language Support**

The system supports both English (`en`) and Kannada (`kn`) languages:

* UI text can be displayed in either language
* Scheme names and descriptions are bilingual (name_hi/name_en, description_hi/description_en)
* AI responses are generated in the user's selected language
* Language preference stored per-user in the database
* Both `["en"]` and `["en", "kn"]` language tag formats supported

---

# **Karnataka-Specific Application Flow**

1. **User registers/logs in** with username/password
2. **User selects language** (English or Kannada)
3. **User can browse schemes** via `/schemes` endpoint or search
4. **User can ask the AI chatbot** via `/ask` endpoint about schemes
5. **AI provides replies** referencing Karnataka schemes with eligibility, benefits, and application steps
6. **Application methods** include: Seva Sindhu (sevasindhu.karnataka.gov.in), Grama One, Bapuji Seva Kendra, Nadakacheri, or nearest Gram Panchayat office
7. **User profile** stores district, taluk, village, and preferences for personalized scheme recommendations

---