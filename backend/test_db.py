import sys
import os

# Add backend directory to sys.path so we can import services
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from services.supabase_service import get_supabase

supabase = get_supabase()
try:
    print("Testing get memories...")
    res = supabase.table('memories').select('*').limit(1).execute()
    print("Success:", res)
except Exception as e:
    print('ERROR type:', type(e))
    print('ERROR message:', e)
