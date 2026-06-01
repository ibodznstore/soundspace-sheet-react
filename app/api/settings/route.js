import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();

  const { data: settings, error } = await supabase
    .from("site_settings")
    .select("key, value, updated_at");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const settingsMap = {};
  for (const row of settings) {
    settingsMap[row.key] = row.value;
  }

  return NextResponse.json({ settings: settingsMap });
}

export async function PATCH(request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("user_profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const VALID_KEYS = [
    "submissions_open",
    "auto_cache_on_submit",
    "max_file_size_bytes",
    "rate_limit_submissions_per_hour",
    "featured_map_ids",
    "difficulty_labels",
    "announcement_banner",
  ];

  const updates = {};
  for (const key of VALID_KEYS) {
    if (body[key] !== undefined) {
      updates[key] = body[key];
    }
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: "No valid settings to update" },
      { status: 400 }
    );
  }

  const errors = [];
  const updated = {};

  for (const [key, value] of Object.entries(updates)) {
    const { data, error } = await supabase
      .from("site_settings")
      .upsert(
        {
          key,
          value: JSON.parse(JSON.stringify(value)),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      )
      .select()
      .single();

    if (error) {
      errors.push({ key, error: error.message });
    } else {
      updated[data.key] = data.value;
    }
  }

  if (errors.length > 0) {
    return NextResponse.json(
      { error: "Some settings failed to update", details: errors, updated },
      { status: 207 }
    );
  }

  return NextResponse.json({ settings: updated });
}
