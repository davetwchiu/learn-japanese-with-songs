import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { managementDestination } from "../app/management-destination";

const source = (path: string) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("native and hydrated management login allow only local management destinations", () => {
  assert.equal(managementDestination("/import"), "/import");
  assert.equal(managementDestination("/songs/haru/manage"), "/songs/haru/manage");
  assert.equal(managementDestination("/songs/%E6%98%A5/manage"), "/songs/%E6%98%A5/manage");
  for (const value of [null, "", "https://evil.example/import", "//evil.example/import",
    "/songs/../manage", "/songs/%2e%2e/manage", "/songs/%2fmanage/manage",
    "/songs/%5cmanage/manage", "/songs/%00/manage", "/import?next=https://evil.example",
    "/songs/%/manage", "/songs/abc/manage#frag"]) {
    assert.equal(managementDestination(value), "/", String(value));
  }
});

test("reading is public while management pages and mutation routes remain protected", async () => {
  const [layout, list, song, importer, importPage, managePage, auth, worker] = await Promise.all([
    source("app/layout.tsx"), source("app/api/songs/route.ts"), source("app/api/songs/[slug]/route.ts"),
    source("app/api/import/route.ts"), source("app/import/page.tsx"), source("app/songs/[slug]/manage/page.tsx"),
    source("app/api/auth/[action]/route.ts"), source("public/sw.js"),
  ]);
  assert.doesNotMatch(layout, /LoginView|isPasswordAuthenticated/);
  assert.doesNotMatch(list, /requestIsAuthenticated/);
  assert.doesNotMatch(song.split("export async function PATCH")[0], /await requestIsAuthenticated/);
  for (const page of [importPage, managePage]) {
    assert.match(page, /isMirrorReadOnly\(\).*redirect/);
    assert.match(page, /if \(!\(await isPasswordAuthenticated\(\)\)\)/);
    assert.match(page, /LoginView returnTo=/);
  }
  for (const mutation of [song.split("export async function PATCH")[1].split("export async function DELETE")[0],
    song.split("export async function DELETE")[1], importer]) {
    assert.match(mutation, /mirrorReadOnlyResponse\(\)/);
    assert.match(mutation, /await requestIsAuthenticated\(request\)/);
    assert.match(mutation, /status: 401/);
    assert.match(mutation, /sameOrigin\(request\)/);
  }
  assert.match(auth, /managementDestination\(formData\?\.get\("returnTo"\)\)/);
  assert.match(worker, /isManagementPath\(url\.pathname\)/);
  assert.match(worker, /isManagementPath\(target\.pathname\)/);
});
