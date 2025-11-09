import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://hvysfdgbwrswsvusmnuj.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh2eXNmZGdid3Jzd3N2dXNtbnVqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE5NzEzOTMsImV4cCI6MjA3NzU0NzM5M30.AExRoYpAvjhlOkvHIUcQxpkpce6aMGZ_a7PMrxgzozU'

export const supabase = createClient(supabaseUrl, supabaseKey)
