import json
from typing import List, Dict, Any
from services.supabase_service import get_supabase
from services.groq_service import get_groq_completion
import datetime

class HindsightMemoryManager:
    def __init__(self):
        self.supabase = get_supabase()

    def get_memories(self, client_id: str, limit: int = 5) -> List[Dict[str, Any]]:
        try:
            res = self.supabase.table("memories").select("*").eq("client_id", client_id).order("confidence", desc=True).limit(limit).execute()
            return res.data
        except Exception as e:
            print(f"Error fetching memories: {e}")
            return []

    def extract_and_store_memories(self, client_id: str, user_message: str, assistant_message: str):
        system_prompt = """
You are Hindsight, an AI memory extraction system. 
Extract any new facts, preferences, objections, or action items from the conversation turn.
Format the output as a JSON list of objects, each containing:
- fact: A concise statement (e.g., "Prefers async communication")
- category: "preference", "event", "objection", or "action_item"
- confidence: integer from 1 to 100 representing confidence.
Output ONLY valid JSON.
"""
        prompt = f"User: {user_message}\nAssistant: {assistant_message}"
        
        result = get_groq_completion(
            prompt=prompt,
            system_message=system_prompt,
            model="llama-3.1-8b-instant",
            temperature=0.1
        )
        
        try:
            content = result["content"]
            start_idx = content.find("[")
            end_idx = content.rfind("]")
            
            if start_idx != -1 and end_idx != -1:
                json_str = content[start_idx:end_idx+1]
            else:
                json_str = "[]"
                
            try:
                extracted_memories = json.loads(json_str)
            except json.JSONDecodeError as e:
                print(f"JSON Parse Error in Hindsight: {e}. Content was: {content}")
                extracted_memories = []
            
            for mem in extracted_memories:
                self.supabase.table("memories").insert({
                    "client_id": client_id,
                    "fact": mem.get("fact"),
                    "category": mem.get("category"),
                    "confidence": mem.get("confidence", 80),
                }).execute()
        except Exception as e:
            print(f"Error extracting or storing memories: {e}")

hindsight_manager = HindsightMemoryManager()
