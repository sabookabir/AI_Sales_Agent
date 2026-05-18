from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from services.supabase_service import get_supabase

router = APIRouter()
supabase = get_supabase()

@router.get("/logs")
async def get_logs(client_id: Optional[str] = None, limit: int = Query(50, le=100)):
    try:
        query = supabase.table("runtime_logs").select("*").order("created_at", desc=True).limit(limit)
        if client_id:
            query = query.eq("client_id", client_id)
        res = query.execute()
        return res.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
