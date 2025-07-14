import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://supabase.com/dashboard/project/dluqvssxngscrgzblmgt/settings/general';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRsdXF2c3N4bmdzY3JnemJsbWd0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTA5NDQ0OTcsImV4cCI6MjA2NjUyMDQ5N30.FQCSWz-GclqT_oxnN6Ad9lWHBQnM1Kc20b_Wn4bErqA';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
