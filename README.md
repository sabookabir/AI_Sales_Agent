# Memory-Powered Sales Meeting Assistant

A production-quality SaaS application for sales professionals. It leverages Hindsight-inspired persistent AI memory to recall past client interactions, and uses Cascadeflow logic to dynamically route queries to the most cost-effective LLM (Groq LLaMA-3 / Mixtral) based on task complexity.

## Prerequisites
- Node.js 18+ and npm
- Python 3.11+
- Supabase account & project
- Groq API Key
- (Optional) Hindsight API Key & Cascadeflow API Key (if using external providers instead of the built-in simulated layer).

## Setup Instructions

1. **Clone the repository and configure environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your actual API keys and Supabase credentials
   ```

2. **Database Setup**
   - Open your Supabase project dashboard -> SQL Editor.
   - Copy the contents of `backend/database.sql` and run it to create the tables.

3. **Backend Setup**
   ```bash
   cd backend
   python -m venv venv
   source venv/Scripts/activate # Windows: .\venv\Scripts\activate
   pip install -r requirements.txt
   
   # Run the seed script to populate mock data
   python seed.py
   
   # Start the FastAPI server
   uvicorn main:app --reload
   ```

4. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

5. **Docker Compose (Alternative)**
   Ensure you have created `backend/Dockerfile` and `frontend/Dockerfile` if you wish to use the provided `docker-compose.yml`.

## Architecture Details

- **Hindsight Memory System**: Simulates Hindsight's memory layer via Supabase. After every assistant response, a background task extracts facts, preferences, objections, and action items, saving them with confidence scores. During new chats, top memories are injected into the prompt.
- **Cascadeflow Routing**: A lightweight `llama3-8b` call categorizes user queries as SIMPLE, MEDIUM, or COMPLEX. It routes simple queries to an 8B model, medium to Mixtral, and complex to a 70B model, significantly optimizing costs while maintaining performance.

## 5-Step Demo Script

1. **Select Client**: Click on "Marcus Webb" in the left sidebar to load his profile.
2. **Review Memories**: Look at the right sidebar (Memory Panel) to see facts extracted from previous meetings (e.g., "Wants API-first approach").
3. **Chat (Simple Task)**: Type "Hello" to test the system. The Runtime Logs (bottom right) will show `llama3-8b` was used with very low latency.
4. **Chat (Complex Task)**: Type "I need to draft a multi-step negotiation strategy for Marcus considering his budget." The system will route this to `llama3-70b` and record the cost.
5. **Generate Follow-Up**: Click "Generate Follow-up". The system will draft a highly personalized email incorporating the latest session context and historical memories.
