from supabase import Client, create_client
url = 'https://waxyxafkplktqmfalmln.supabase.co'
api = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndheHl4YWZrcGxrdHFtZmFsbWxuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc5NzAwODIsImV4cCI6MjA4MzU0NjA4Mn0.QFs_-ives_SDOWXKlFBpJOgrH_p717bu8aPrnTbh4uU'
api_url: str = url
key: str = api

def create_supabase_client():
    supabase: Client = create_client(url, key)
    return supabase


