const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Try to load from .env or .env.local if they exist
const envPaths = ['.env', '.env.local'];
for (const envPath of envPaths) {
  if (fs.existsSync(path.resolve(process.cwd(), envPath))) {
    require('dotenv').config({ path: envPath });
    break;
  }
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Error: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY must be set.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function ping() {
  console.log('Pinging Supabase to keep it alive...');
  try {
    const { data, error } = await supabase.from('products').select('id').limit(1);
    if (error) {
      console.error('Error pinging Supabase:', error.message);
      process.exit(1);
    } else {
      console.log('Ping successful:', data);
    }
  } catch (err) {
    console.error('Unexpected error during ping:', err.message);
    process.exit(1);
  }
}

ping();
