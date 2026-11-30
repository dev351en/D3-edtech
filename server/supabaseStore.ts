import { getSupabaseAdmin, isSupabaseConfigured } from './supabaseClient.ts';

/**
 * Durable persistence for the portal database.
 *
 * The application keeps its state in a single JSON document (see
 * `server/store.ts`). We mirror that document into one row of a Postgres
 * table so state survives redeploys and restarts on hosts without a
 * persistent disk (Render free tier, Railway, etc.).
 *
 * Table definition lives in `supabase/schema.sql`.
 */
export const STORE_TABLE = 'portal_state';
const STORE_ROW_ID = 'default';

export function isSupabaseStoreEnabled(): boolean {
  return isSupabaseConfigured();
}

function describeError(err: { message?: string; code?: string; hint?: string } | null): string {
  if (!err) return 'unknown error';
  const parts = [err.message || 'unknown error'];
  if (err.code) parts.push(`code=${err.code}`);
  if (err.hint) parts.push(`hint=${err.hint}`);
  return parts.join(' ');
}

export async function loadStoreSnapshot<T>(): Promise<T | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from(STORE_TABLE)
    .select('data')
    .eq('id', STORE_ROW_ID)
    .maybeSingle();

  if (error) {
    throw new Error(describeError(error));
  }
  if (!data || data.data == null) return null;
  return data.data as T;
}

export async function saveStoreSnapshot(data: unknown): Promise<void> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return;

  const { error } = await supabase.from(STORE_TABLE).upsert(
    {
      id: STORE_ROW_ID,
      data,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );

  if (error) {
    throw new Error(describeError(error));
  }
}
