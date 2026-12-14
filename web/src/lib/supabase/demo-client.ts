import type { SupabaseClient } from "@supabase/supabase-js";
import { DEMO_USER, demoTables, demoUsers } from "../demo-data";
import type { Database } from "./database.types";

// Stand-in for the Supabase client in demo mode (see ../demo.ts). Implements
// only what this app's call sites use: a signed-in demo user, table reads
// answered from ../demo-data.ts, and writes that succeed without saving.
// Column lists are not applied -- reads return whole rows.

type Row = Record<string, unknown>;

// Foreign keys behind the embedded selects the pages use, e.g.
// conversations.select("id, characters(display_name)").
const EMBED_KEYS: Record<string, string> = {
  characters: "character_id",
  conversations: "conversation_id",
};

// Reads "user_id" and embedded columns like "conversations.user_id".
function get(row: Row, column: string) {
  return column.split(".").reduce<unknown>((value, key) => (value as Row | null)?.[key], row);
}

class DemoQuery implements PromiseLike<{ data: unknown; count: number; error: null }> {
  private rows: Row[];
  private returnsRows = true;
  private one = false;

  constructor(
    private tables: Record<string, Row[] | undefined>,
    table: string
  ) {
    this.rows = tables[table] ?? [];
  }

  select(columns = "*", options?: { count?: string; head?: boolean }) {
    for (const [, relation] of columns.matchAll(/(\w+)(?:!inner)?\(/g)) {
      const related = this.tables[relation] ?? [];
      this.rows = this.rows.map((row) => ({
        ...row,
        [relation]: related.find((r) => r.id === row[EMBED_KEYS[relation]]) ?? null,
      }));
    }
    this.returnsRows = !options?.head;
    return this;
  }

  // Writes resolve like the real thing but nothing is stored.
  insert(values: Row | Row[]) {
    this.rows = [values].flat().map((v) => ({ id: crypto.randomUUID(), ...v }));
    this.returnsRows = false;
    return this;
  }
  update() {
    this.rows = [];
    this.returnsRows = false;
    return this;
  }
  delete() {
    return this.update();
  }

  eq(column: string, value: unknown) {
    this.rows = this.rows.filter((row) => get(row, column) === value);
    return this;
  }
  gte(column: string, value: string | number) {
    this.rows = this.rows.filter((row) => (get(row, column) as typeof value) >= value);
    return this;
  }
  order(column: string, { ascending = true } = {}) {
    this.rows = [...this.rows].sort((a, b) => {
      const [x, y] = [get(a, column), get(b, column)] as [string, string];
      return (x < y ? -1 : x > y ? 1 : 0) * (ascending ? 1 : -1);
    });
    return this;
  }
  limit(count: number) {
    this.rows = this.rows.slice(0, count);
    return this;
  }
  single() {
    this.one = true;
    return this;
  }
  maybeSingle() {
    return this.single();
  }

  then<A, B>(
    onfulfilled?: ((value: { data: unknown; count: number; error: null }) => A | PromiseLike<A>) | null,
    onrejected?: ((reason: unknown) => B | PromiseLike<B>) | null
  ) {
    const data = !this.returnsRows ? null : this.one ? (this.rows[0] ?? null) : this.rows;
    return Promise.resolve({ data, count: this.rows.length, error: null }).then(
      onfulfilled,
      onrejected
    );
  }
}

export function createDemoClient() {
  const signedIn = async () => ({
    data: { user: DEMO_USER, session: { user: DEMO_USER } },
    error: null,
  });
  const ok = async () => ({ data: null, error: null });

  const client = {
    auth: {
      getUser: signedIn,
      getSession: signedIn,
      getClaims: async () => ({
        data: { claims: { sub: DEMO_USER.id, email: DEMO_USER.email } },
        error: null,
      }),
      signUp: signedIn,
      signInWithPassword: signedIn,
      signOut: ok,
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      admin: {
        signOut: ok,
        listUsers: async () => ({ data: { users: demoUsers() }, error: null }),
      },
    },
    from: (table: string) => new DemoQuery(demoTables(), table),
    rpc: ok,
  };

  // Cast once here so every call site keeps the real client's types.
  return client as unknown as SupabaseClient<Database>;
}
