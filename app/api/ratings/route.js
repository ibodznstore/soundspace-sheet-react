import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rateLimit";

export async function POST(request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { allowed, retryAfterMs } = rateLimit(`ratings:${user.id}`, { maxRequests: 30, windowMs: 3600_000 });
  if (!allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Try again later." },
      { status: 429, headers: { "Retry-After": String(Math.ceil(retryAfterMs / 1000)) } }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { map_id, star_rating, difficulty_rating } = body;

  if (!map_id) {
    return NextResponse.json({ error: "map_id is required" }, { status: 400 });
  }

  if (
    !Number.isInteger(star_rating) ||
    star_rating < 1 ||
    star_rating > 5
  ) {
    return NextResponse.json(
      { error: "star_rating must be an integer between 1 and 5" },
      { status: 400 }
    );
  }

  if (
    !Number.isInteger(difficulty_rating) ||
    difficulty_rating < 1 ||
    difficulty_rating > 10
  ) {
    return NextResponse.json(
      { error: "difficulty_rating must be an integer between 1 and 10" },
      { status: 400 }
    );
  }

  const { data: map, error: mapErr } = await supabase
    .from("maps")
    .select("id, status")
    .eq("id", map_id)
    .single();

  if (mapErr || !map) {
    return NextResponse.json({ error: "Map not found" }, { status: 404 });
  }

  if (map.status !== "approved") {
    return NextResponse.json(
      { error: "Cannot rate a map that is not approved" },
      { status: 403 }
    );
  }

  const { data: rating, error: ratingErr } = await supabase
    .from("ratings")
    .upsert(
      {
        map_id,
        user_id: user.id,
        star_rating,
        difficulty_rating,
      },
      { onConflict: "map_id,user_id" }
    )
    .select("id, map_id, user_id, star_rating, difficulty_rating, created_at, updated_at")
    .single();

  if (ratingErr) {
    return NextResponse.json({ error: ratingErr.message }, { status: 500 });
  }

  const { data: agg } = await supabase
    .from("maps_with_ratings")
    .select("avg_star_rating, avg_difficulty_rating, rating_count")
    .eq("id", map_id)
    .single();

  return NextResponse.json({
    rating,
    aggregates: agg || null,
  });
}
