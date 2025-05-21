// src/lib/supabase.js
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://qnddlaxrmcytvbggkdnx.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFuZGRsYXhybWN5dHZiZ2drZG54Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc0NDc3OTQ1NiwiZXhwIjoyMDYwMzU1NDU2fQ.zRF92f0AbClx_ZVm325-pTYo3flv-Lx7poB4wKrD6Ac"; // Pega tu clave aquí

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
