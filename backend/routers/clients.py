from fastapi import APIRouter, HTTPException
from models.schemas import ClientCreate
from services.supabase_service import get_supabase
import logging

router = APIRouter()
supabase = get_supabase()

@router.get("/clients")
async def get_clients():
    try:
        res = supabase.table("clients").select("*").order("created_at", desc=True).execute()
        return res.data
    except Exception as e:
        logging.error(f"Error fetching clients: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch clients")

@router.post("/clients")
async def create_client(client: ClientCreate):
    try:
        res = supabase.table("clients").insert({
            "name": client.name,
            "company": client.company,
            "role": client.role,
            "notes": client.notes
        }).execute()
        return res.data[0]
    except Exception as e:
        print(f"DEBUG CREATE CLIENT ERROR: {str(e)}")
        logging.error(f"Error creating client: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/clients/{client_id}/memory")
async def get_client_memory(client_id: str):
    try:
        res = supabase.table("memories").select("*").eq("client_id", client_id).order("confidence", desc=True).execute()
        return res.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/clients/{client_id}/memory")
async def clear_client_memory(client_id: str):
    try:
        res = supabase.table("memories").delete().eq("client_id", client_id).execute()
        
        # We should also clear the meeting context for this client?
        # The request just says clear memory, so we'll just delete memories.
        return {"status": "success", "message": "Memory cleared"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/clients/{client_id}/sessions")
async def get_client_sessions(client_id: str):
    try:
        res = supabase.table("conversations").select("*").eq("client_id", client_id).order("started_at", desc=True).execute()
        return res.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
