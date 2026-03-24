import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://vucrxpinwvjupwowvhbl.supabase.co";
const supabaseAnonKey = "sb_publishable_UNUwQAA1LOEKywyrummBoQ_9QBrEbWU";

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
