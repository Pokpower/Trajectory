import { createClient } from "@supabase/supabase-js";

// --- Setup ---
// 1. Create a free project at https://supabase.com
// 2. In the SQL editor, run:
//
//    create table kv_store (
//      id text primary key,
//      key text not null,
//      value text not null,
//      shared boolean not null default false,
//      owner text,
//      updated_at timestamptz default now()
//    );
//    create index kv_store_key_idx on kv_store (key);
//    alter table kv_store enable row level security;
//    create policy "public read/write" on kv_store for all using (true) with check (true);
//
//    (This policy is permissive on purpose to match the simple get/set/list model below.
//    If you want to lock it down later, that's the place to do it.)
//
// 3. In Project Settings > API, copy the "Project URL" and "anon public" key.
// 4. Create a .env file at the project root with:
//      VITE_SUPABASE_URL=your-project-url
//      VITE_SUPABASE_ANON_KEY=your-anon-key

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn(
    "Supabase n'est pas configuré — ajoute VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY dans un fichier .env"
  );
}

const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

// Anonymous per-device identity, since there's no login system.
// Personal ("shared: false") data is scoped to this ID, stored in localStorage.
function getDeviceId() {
  let id = localStorage.getItem("trajectory-device-id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("trajectory-device-id", id);
  }
  return id;
}

function rowId(key, shared) {
  return shared ? `shared:${key}` : `${getDeviceId()}:${key}`;
}

export const storage = {
  async get(key, shared = false) {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("kv_store")
      .select("value")
      .eq("id", rowId(key, shared))
      .maybeSingle();
    if (error || !data) return null;
    return { key, value: data.value, shared };
  },

  async set(key, value, shared = false) {
    if (!supabase) return null;
    const { error } = await supabase.from("kv_store").upsert({
      id: rowId(key, shared),
      key,
      value: typeof value === "string" ? value : JSON.stringify(value),
      shared,
      owner: shared ? null : getDeviceId(),
      updated_at: new Date().toISOString(),
    });
    if (error) return null;
    return { key, value, shared };
  },

  async delete(key, shared = false) {
    if (!supabase) return null;
    const { error } = await supabase.from("kv_store").delete().eq("id", rowId(key, shared));
    if (error) return null;
    return { key, deleted: true, shared };
  },

  async list(prefix = "", shared = false) {
    if (!supabase) return null;
    let query = supabase.from("kv_store").select("key").eq("shared", shared);
    if (!shared) query = query.eq("owner", getDeviceId());
    if (prefix) query = query.like("key", `${prefix}%`);
    const { data, error } = await query;
    if (error) return null;
    return { keys: (data || []).map((r) => r.key), prefix, shared };
  },
};
