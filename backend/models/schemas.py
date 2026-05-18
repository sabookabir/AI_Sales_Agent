from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime

class ChatRequest(BaseModel):
    client_id: str
    message: str
    session_id: Optional[str] = None

class ChatResponse(BaseModel):
    response: str
    model_used: str
    tokens: int
    cost_usd: float
    latency_ms: int
    memories_recalled: List[Dict[str, Any]]
    session_id: str

class ClientCreate(BaseModel):
    name: str
    company: Optional[str] = None
    role: Optional[str] = None
    notes: Optional[str] = None

class FollowUpRequest(BaseModel):
    client_id: str
    session_id: str

class FollowUpResponse(BaseModel):
    subject: str
    body: str
    memory_sources_used: List[str]

class StatsResponse(BaseModel):
    total_cost_usd: float
    total_calls: int
    avg_latency_ms: float
    model_distribution: Dict[str, int]
    estimated_savings_vs_gpt4: float

class TaskComplexity(BaseModel):
    complexity: str  # "SIMPLE", "MEDIUM", "COMPLEX"
