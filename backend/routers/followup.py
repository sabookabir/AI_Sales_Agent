from fastapi import APIRouter, HTTPException
from models.schemas import FollowUpRequest, FollowUpResponse
from services.supabase_service import get_supabase
from services.hindsight_service import hindsight_manager
from services.groq_service import get_groq_completion
import json

router = APIRouter()
supabase = get_supabase()

@router.post("/followup", response_model=FollowUpResponse)
async def generate_followup(request: FollowUpRequest):
    try:
        res_msgs = supabase.table("meeting_context").select("*").eq("session_id", request.session_id).order("created_at").execute()
        messages = res_msgs.data
        
        session_transcript = ""
        for m in messages:
            session_transcript += f"[{m['role'].upper()}]: {m['content']}\n"
            
        memories = hindsight_manager.get_memories(request.client_id, limit=10)
        memory_context = "\n".join([f"- {m['fact']}" for m in memories])
        
        system_prompt = f"""
You are an expert sales assistant. Write a personalized follow-up email based on the meeting transcript and the client's past memories.
Use the following memories to deeply personalize the email:
{memory_context}

Output the result as a JSON object with 'subject' and 'body'.
"""
        
        result = get_groq_completion(
            prompt=f"Meeting Transcript:\n{session_transcript}",
            system_message=system_prompt,
            model="llama-3.1-8b-instant",
            temperature=0.4
        )
        
        content = result["content"]
        start_idx = content.find("{")
        end_idx = content.rfind("}")
        
        if start_idx != -1 and end_idx != -1:
            json_str = content[start_idx:end_idx+1]
        else:
            json_str = "{}"
            
        try:
            data = json.loads(json_str)
        except json.JSONDecodeError as e:
            print(f"JSON Parse Error in Followup: {e}. Content was: {content}")
            data = {}
        sources = [m["fact"] for m in memories]
        
        return FollowUpResponse(
            subject=data.get("subject", "Follow up from our meeting"),
            body=data.get("body", content),
            memory_sources_used=sources
        )
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
