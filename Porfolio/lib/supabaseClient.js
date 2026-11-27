import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.VITE_SUPABASE_URL ||
  "https://bmsbrezgufcfdrpknief.supabase.co";

const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY ||
  "sb_publishable_WClsTTsSGYp0UXvGjCvdog_stdfXOUQ";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
