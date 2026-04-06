from supabase.client import create_client, Client
from app.config import get_settings

settings = get_settings()

def get_supabase() -> Client:
    # Ensure URL and KEY are present before creating the client to avoid errors if env is not set up perfectly yet.
    if settings.supabase_url and settings.supabase_service_key:
        return create_client(settings.supabase_url, settings.supabase_service_key)
    elif settings.supabase_url and settings.supabase_anon_key:
        return create_client(settings.supabase_url, settings.supabase_anon_key)
    return None
