import { describe, it, expect, afterEach } from "vitest";
import request from "supertest";
import Database from "better-sqlite3";
import { migrate } from "../../src/db/migrate.js";
import { createApp } from "../../src/app.js";

describe("Demo mode", () => {
  let db: Database.Database;
  const makeDb = () => {
    db = new Database(":memory:");
    migrate(db);
    return db;
  };

  afterEach(() => {
    db.close();
  });

  it("serves the public demo page at / by default", async () => {
    const res = await request(createApp({ db: makeDb() })).get("/");
    expect(res.status).toBe(200);
    expect(res.text).toContain("Kody Demo");
  });

  it("redirects / to the admin dashboard when the demo is off (internal deployment)", async () => {
    const res = await request(createApp({ db: makeDb(), demo: false })).get("/");
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe("/admin/");
  });

  it("keeps the health check available without the demo", async () => {
    const res = await request(createApp({ db: makeDb(), demo: false })).get("/health");
    expect(res.status).toBe(200);
  });
});
