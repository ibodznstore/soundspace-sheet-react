/**
 * Import scraped maps into Supabase.
 *
 * Requires a Supabase service-role key to bypass RLS and a
 * user ID to attribute the imports to.
 *
 * Usage:
 *   SUPABASE_SERVICE_ROLE_KEY=<key> \
 *   node scripts/import.mjs <admin-user-uuid>
 *
 * Reads scraped-maps.json (output of scrape.mjs) in the same directory.
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ADMIN_USER_ID = process.argv[2];

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error(
    "Missing env vars. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
  );
  process.exit(1);
}

if (!ADMIN_USER_ID) {
  console.error("Usage: node scripts/import.mjs <admin-user-uuid>");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function importMaps() {
  const jsonPath = resolve(__dirname, "scraped-maps.json");
  const maps = JSON.parse(readFileSync(jsonPath, "utf-8"));

  console.log(`Loaded ${maps.length} maps from scraped-maps.json`);

  const { data: existing } = await supabase
    .from("maps")
    .select("github_raw_url");

  const existingUrls = new Set((existing || []).map((m) => m.github_raw_url));
  const newMaps = maps.filter((m) => !existingUrls.has(m.github_raw_url));

  console.log(`${maps.length - newMaps.length} already exist, importing ${newMaps.length} new maps`);

  if (newMaps.length === 0) {
    console.log("Nothing to import.");
    return;
  }

  const BATCH = 50;
  let inserted = 0;
  let failed = 0;

  for (let i = 0; i < newMaps.length; i += BATCH) {
    const batch = newMaps.slice(i, i + BATCH).map((m) => ({
      title: m.title,
      artist: m.artist,
      creator: m.creator,
      github_raw_url: m.github_raw_url,
      suggested_difficulty: m.suggested_difficulty,
      copy_count: m.copy_count,
      status: "approved",
      submitted_by: ADMIN_USER_ID,
    }));

    const { data, error } = await supabase.from("maps").insert(batch).select("id");

    if (error) {
      console.error(`Batch ${Math.floor(i / BATCH) + 1} failed:`, error.message);
      failed += batch.length;
    } else {
      inserted += data.length;
      console.log(
        `Batch ${Math.floor(i / BATCH) + 1}: inserted ${data.length} maps (${inserted}/${newMaps.length})`
      );
    }
  }

  console.log(`\nDone. Inserted: ${inserted}, Failed: ${failed}`);
}

importMaps().catch((err) => {
  console.error("Import failed:", err);
  process.exit(1);
});
