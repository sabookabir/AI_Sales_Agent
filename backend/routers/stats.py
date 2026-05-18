from fastapi import APIRouter, HTTPException
from services.supabase_service import get_supabase

router = APIRouter()
supabase = get_supabase()

@router.get("/stats")
async def get_stats():
    try:
        res = supabase.table("runtime_logs").select("*").execute()
        logs = res.data
        
        total_calls = len(logs)
        total_cost_usd = sum(log.get("cost_usd", 0) for log in logs)
        avg_latency_ms = sum(log.get("latency_ms", 0) for log in logs) / total_calls if total_calls > 0 else 0
        
        model_distribution = {}
        for log in logs:
            model = log.get("model_used", "unknown")
            model_distribution[model] = model_distribution.get(model, 0) + 1
            
        total_input = sum(log.get("tokens_input", 0) for log in logs)
        total_output = sum(log.get("tokens_output", 0) for log in logs)
        gpt4_cost = (total_input / 1_000_000) * 10.0 + (total_output / 1_000_000) * 30.0
        
        estimated_savings = gpt4_cost - total_cost_usd
        
        return {
            "total_cost_usd": round(total_cost_usd, 6),
            "total_calls": total_calls,
            "avg_latency_ms": round(avg_latency_ms, 2),
            "model_distribution": model_distribution,
            "estimated_savings_vs_gpt4": round(estimated_savings, 4)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
