import { createClient } from '@supabase/supabase-js';

// 🔴 ACTION REQUIRED: PASTE YOUR KEYS BELOW
// Go to Supabase Dashboard -> Project Settings -> API
const SUPABASE_URL = 'https://fccbnatwmdlfjemtiffn.supabase.co'; 
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZjY2JuYXR3bWRsZmplbXRpZmZuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYwNTg2ODUsImV4cCI6MjA4MTYzNDY4NX0.a1HBUFdn9wEFd-S1_tyTRMTIHW0WJgiMNvd3cl4LntM';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);