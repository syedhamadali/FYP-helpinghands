import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://yjxdrqiduilvjyalodem.supabase.co';
const supabaseKey = 'sb_publishable_EOBJdA9f0ECW7X2uXH63WA_3uyo9G7k';

export const supabase = createClient(supabaseUrl, supabaseKey);
