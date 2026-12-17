import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { expect, it } from "vitest";

it("applies migrations, restricts table access and seeds exactly three users on repeated runs", async () => {
  const db = new PGlite();
  try {
    await db.exec(
      "create role anon; create role authenticated; create role service_role bypassrls;",
    );
    for (const file of readdirSync("supabase/migrations")
      .filter((f) => f.endsWith(".sql"))
      .sort()) {
      await db.exec(readFileSync("supabase/migrations/" + file, "utf8"));
    }
    const seed = readFileSync("supabase/seed.sql", "utf8");
    await db.exec(seed);
    await db.exec(seed);
    const tables = ["users", "documents", "document_shares"];
    for (const table of tables) {
      const result = await db.query(
        `select relrowsecurity as enabled,
 has_table_privilege('anon',oid,'select,insert,update,delete') as anon_access,
 has_table_privilege('authenticated',oid,'select,insert,update,delete') as auth_access,
 has_table_privilege('service_role',oid,'select') as service_access
 from pg_class where oid=$1::regclass`,
        [table],
      );
      expect(result.rows).toEqual([
        {
          enabled: true,
          anon_access: false,
          auth_access: false,
          service_access: true,
        },
      ]);
    }
    await db.exec("set role service_role");
    expect(
      (await db.query("select name from public.users order by name")).rows,
    ).toEqual([{ name: "Alice" }, { name: "Bob" }, { name: "Charlie" }]);
  } finally {
    await db.close();
  }
}, 30000);
