// To use D1, you must pass the env.DB binding (e.g., from Cloudflare Workers context).
let d1Instance: any = null;
let localDb: any = null;

/**
 * Initializes the database instance with the Cloudflare D1 binding.
 * 
 * @param db The env.DB object provided by Cloudflare
 */
export function initDB(db: any) {
  d1Instance = db;
}

export function getDBType() {
  if (d1Instance) return 'Cloudflare D1';
  if (localDb) return 'Local SQLite (better-sqlite3)';
  return 'Not Initialized';
}

/**
 * Executes a raw SQL query against the Cloudflare D1 database.
 * Note: D1 uses SQLite, so ensure queries are SQLite-compatible.
 * 
 * @param sql The SQL query string (use ? for parameters)
 * @param params Optional array of parameters to substitute into the query
 * @returns An object containing the rows to remain compatible with existing code
 */
export async function query(sql: string, params: any[] = []) {
  // Use D1 if initialized (Cloudflare context)
  if (d1Instance) {
    try {
      const stmt = d1Instance.prepare(sql).bind(...params);
      const result = await stmt.all();
      return {
        rows: result.results || [],
        success: result.success
      };
    } catch (error) {
      console.error("D1 Query Error:", error);
      throw error;
    }
  }
  
  // Local fallback for Node.js environment (server.ts)
  if (typeof process !== 'undefined' && process.env) {
    try {
      if (!localDb) {
        let Database;
        try {
          const modName = 'better-sqlite3';
          const mod = await import(/* @vite-ignore */ modName);
          Database = mod.default || mod;
        } catch (e) {
          console.error("Failed to load better-sqlite3 module via dynamic import", e);
          throw e;
        }
        localDb = new Database('local.db');
        // Auto-initialize core tables for local dev
        try {
          localDb.exec(`
            CREATE TABLE IF NOT EXISTS store_settings (
              key VARCHAR(50) PRIMARY KEY,
              value TEXT
            );
            CREATE TABLE IF NOT EXISTS users (
              id TEXT PRIMARY KEY,
              email TEXT UNIQUE,
              name TEXT,
              role TEXT,
              permissions TEXT
            );
          `);
        } catch (initErr) {
          console.warn("Failed to auto-initialize local tables:", initErr);
        }
      }
      
      const stmt = localDb.prepare(sql);
      const isSelect = sql.trim().toUpperCase().startsWith('SELECT');
      
      if (isSelect) {
        const rows = stmt.all(...params);
        return { rows, success: true };
      } else {
        const info = stmt.run(...params);
        return { rows: [], success: info.changes > 0 };
      }
    } catch (error) {
      console.error("Local SQLite Error:", error);
      throw error;
    }
  }

  throw new Error("Database not initialized. Ensure initDB(env.DB) is called before querying.");
}
