// src/api/supabase.ts
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://waxyxafkplktqmfalmln.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndheHl4YWZrcGxrdHFtZmFsbWxuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc5NzAwODIsImV4cCI6MjA4MzU0NjA4Mn0.QFs_-ives_SDOWXKlFBpJOgrH_p717bu8aPrnTbh4uU"; // Public anon key
export const supabase = createClient(supabaseUrl, supabaseKey);
