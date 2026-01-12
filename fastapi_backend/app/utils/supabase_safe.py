import time
from httpx import TimeoutException

def safe_supabase_query(query_func, retries=3, delay=1):
    for attempt in range(retries):
        try:
            return query_func()
        except TimeoutException:
            if attempt < retries - 1:
                time.sleep(delay)
            else:
                raise
        except Exception as e:
            if attempt < retries - 1:
                time.sleep(delay)
            else:
                raise
