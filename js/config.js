// ─────────────────────────────────────────────────────────────
// Cloud accounts (sync across devices, writing circles, public portfolios)
// 1. Create a free project at https://supabase.com
// 2. Run supabase/schema.sql in the project's SQL editor
// 3. Paste your Project URL and publishable (anon) key below
// The publishable/anon key is safe to commit. NEVER paste the secret/service_role key.
// Leave both blank to run with accounts stored only on each device.
// ─────────────────────────────────────────────────────────────
export const CONFIG = {
  appName: 'Proving Grounds',
  supabaseUrl: '',
  supabaseKey: '',
  // Model used by the optional AI coach (each writer adds their own API key in Settings).
  aiModel: 'claude-sonnet-5-5'
};
