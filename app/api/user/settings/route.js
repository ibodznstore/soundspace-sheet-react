import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile, error } = await supabase
    .from("user_profiles")
    .select("theme, default_sort, cards_per_page, difficulty_display, compact_mode")
    .eq("id", user.id)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ settings: profile });
}

const ALLOWED_FIELDS = {
  theme: (v) => ["light", "dark", "system"].includes(v),
  default_sort: (v) => ["newest", "top_rated", "most_copied", "difficulty"].includes(v),
  cards_per_page: (v) => Number.isInteger(v) && v >= 5 && v <= 100,
  difficulty_display: (v) => ["number", "label"].includes(v),
  compact_mode: (v) => typeof v === "boolean",
};

export async function PATCH(request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const updates = {};
  for (const [field, validate] of Object.entries(ALLOWED_FIELDS)) {
    if (body[field] !== undefined) {
      if (!validate(body[field])) {
        return NextResponse.json(
          { error: `Invalid value for ${field}` },
          { status: 400 }
        );
      }
      updates[field] = body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: "No valid fields to update" },
      { status: 400 }
    );
  }

  updates.updated_at = new Date().toISOString();

  const { data: profile, error } = await supabase
    .from("user_profiles")
    .update(updates)
    .eq("id", user.id)
    .select("theme, default_sort, cards_per_page, difficulty_display, compact_mode")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ settings: profile });
}
