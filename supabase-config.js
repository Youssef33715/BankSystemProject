// Supabase Configuration
const SUPABASE_URL = 'https://itieckcowpqwwqviplip.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_PsV3Qkv4Mp4-rsP0iAiLaQ_J0PeE7RX';

// Initialize Supabase client
// Note: Make sure @supabase/supabase-js is loaded before this script
if (window.supabase) {
    const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    // Export for use in other files
    window.supabaseClient = supabaseClient;
} else {
    console.error('Supabase library not loaded');
}
