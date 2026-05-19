from fastapi import APIRouter, BackgroundTasks, HTTPException
from models.schemas import ChatRequest, ChatResponse
from services.supabase_service import get_supabase
from services.hindsight_service import hindsight_manager
from services.cascade_service import classify_task, get_model_for_complexity
from services.groq_service import get_groq_completion
import time

router = APIRouter()
supabase = get_supabase()

@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest, background_tasks: BackgroundTasks):
    start_time = time.time()
    
    # 1. Retrieve Memories
    memories = hindsight_manager.get_memories(request.client_id)
    memory_context = "\n".join([f"- [{m['category']}] {m['fact']} (confidence: {m['confidence']})" for m in memories])
    
    # 2. Routing
    complexity = classify_task(request.message)
    model = get_model_for_complexity(complexity)
    
    # 3. Get session / context
    session_id = request.session_id
    if not session_id:
        res = supabase.table("conversations").insert({"client_id": request.client_id}).execute()
        session_id = res.data[0]["id"]
        
    # Fetch recent history
    res = supabase.table("meeting_context").select("*").eq("session_id", session_id).order("created_at").limit(10).execute()
    history = [{"role": msg["role"], "content": msg["content"]} for msg in res.data if msg["role"] in ["user", "assistant"]]
        
    # save user message
    supabase.table("meeting_context").insert({
        "session_id": session_id,
        "client_id": request.client_id,
        "role": "user",
        "content": request.message
    }).execute()
    
    # 4. Generate Response
    system_prompt = f"""You are an AI Sales Meeting Assistant. 
Use the following client memories to personalize your response:
{memory_context}

Be concise, helpful, and professional."""
    
    groq_result = get_groq_completion(
        prompt=request.message,
        system_message=system_prompt,
        model=model,
        temperature=0.7,
        history=history
    )
    
    response_content = groq_result["content"]
    
    # check low-confidence response length for COMPLEX tasks
    if complexity == "COMPLEX" and len(response_content.split()) < 50:
        print("Escalating to more powerful model due to low confidence on complex task.")
        model = "llama-3.3-70b-versatile"
        groq_result = get_groq_completion(
            prompt=request.message,
            system_message=system_prompt,
            model=model,
            temperature=0.7,
            history=history
        )
        response_content = groq_result["content"]

    latency_ms = int((time.time() - start_time) * 1000)
    
    # save assistant message
    supabase.table("meeting_context").insert({
        "session_id": session_id,
        "client_id": request.client_id,
        "role": "assistant",
        "content": response_content
    }).execute()
    
    # log to runtime_logs
    supabase.table("runtime_logs").insert({
        "session_id": session_id,
        "client_id": request.client_id,
        "model_used": model,
        "tokens_input": groq_result["input_tokens"],
        "tokens_output": groq_result["output_tokens"],
        "cost_usd": groq_result["cost_usd"],
        "latency_ms": latency_ms,
        "task_complexity": complexity
    }).execute()
    
    # Extract new memories asynchronously
    background_tasks.add_task(
        hindsight_manager.extract_and_store_memories,
        request.client_id,
        request.message,
        response_content
    )
    
    return ChatResponse(
        response=response_content,
        model_used=model,
        tokens=groq_result["input_tokens"] + groq_result["output_tokens"],
        cost_usd=groq_result["cost_usd"],
        latency_ms=latency_ms,
        memories_recalled=memories,
        session_id=session_id
    )
