try { process.loadEnvFile('.env.supabase'); } catch { /* The file may be supplied by the shell or CI. */ }
const projectRef = process.env.SUPABASE_PROJECT_REF?.trim();
if (!projectRef) {
  console.error('SUPABASE_PROJECT_REF is missing. Add your Supabase project reference to a private environment file first.');
  process.exit(1);
}
console.log(`Supabase project reference detected: ${projectRef}`);
console.log('Run the Supabase CLI link command after installing the CLI: supabase link --project-ref ' + projectRef);
