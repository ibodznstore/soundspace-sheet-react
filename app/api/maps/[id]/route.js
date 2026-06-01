import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { sanitizeText } from "@/lib/sanitize";

export async function GET(request, { params }) {
  const { id } = await params;

  if (!id) {
    return NextResponse.json({ error: "Map ID is required" }, { status: 400 });
  }

  const supabase = await createClient();

  const { data: map, error } = await supabase
    .from("maps_with_ratings")
    .select(
      `
      id,
      title,
      artist,
      creator,
      github_raw_url,
      storage_path,
      cached_content,
      cached_at,
      suggested_difficulty,
      copy_count,
      status,
      submitted_by,
      created_at,
      updated_at,
      avg_star_rating,
      avg_difficulty_rating,
      rating_count
    `
    )
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      return NextResponse.json({ error: "Map not found" }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (map.status !== "approved") {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Map not found" }, { status: 404 });
    }

    if (map.submitted_by === user.id) {
      return NextResponse.json({ map });
    }

    const { data: profile } = await supabase
      .from("user_profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "admin") {
      return NextResponse.json({ error: "Map not found" }, { status: 404 });
    }
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let userRating = null;
  if (user) {
    const { data: rating } = await supabase
      .from("ratings")
      .select("star_rating, difficulty_rating")
      .eq("map_id", id)
      .eq("user_id", user.id)
      .single();

    userRating = rating;
  }

  return NextResponse.json({ map, userRating });
}

export async function PATCH(request, { params }) {
  const { id } = await params;

  if (!id) {
    return NextResponse.json({ error: "Map ID is required" }, { status: 400 });
  }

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

  const ALLOWED_FIELDS = [
    "title",
    "artist",
    "creator",
    "github_raw_url",
    "suggested_difficulty",
    "status",
  ];

  const updates = {};
  for (const field of ALLOWED_FIELDS) {
    if (body[field] !== undefined) {
      updates[field] = body[field];
    }
  }

  if (updates.title) updates.title = sanitizeText(updates.title);
  if (updates.artist) updates.artist = sanitizeText(updates.artist);
  if (updates.creator) updates.creator = sanitizeText(updates.creator);

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: "No valid fields to update" },
      { status: 400 }
    );
  }

  if (updates.status && !["pending", "approved", "rejected"].includes(updates.status)) {
    return NextResponse.json(
      { error: "Invalid status. Must be pending, approved, or rejected" },
      { status: 400 }
    );
  }

  if (
    updates.suggested_difficulty !== undefined &&
    (typeof updates.suggested_difficulty !== "number" ||
      updates.suggested_difficulty < 1 ||
      updates.suggested_difficulty > 10)
  ) {
    return NextResponse.json(
      { error: "suggested_difficulty must be a number between 1 and 10" },
      { status: 400 }
    );
  }

  if (updates.status) {
    updates.reviewed_by = user.id;
  }

  updates.updated_at = new Date().toISOString();

  const { data: map, error } = await supabase
    .from("maps")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      return NextResponse.json({ error: "Map not found" }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ map });
}
