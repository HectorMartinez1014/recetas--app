// src/lib/supabase.js
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://lnbhflkqvmtshzxihtzn.supabase.co";
const SUPABASE_KEY = "sb_publishable_69_e1wxOdu-PiCqjmhZAgw_ege2jrmf"; // Pega tu clave aquí

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
