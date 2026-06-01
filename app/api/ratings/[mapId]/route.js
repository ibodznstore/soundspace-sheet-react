import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request, { params }) {
  const { mapId } = await params;

  if (!mapId) {
    return NextResponse.json({ error: "Map ID is required" }, { status: 400 });
  }

  const supabase = await createClient();

  const { data: map, error: mapErr } = await supabase
    .from("maps_with_ratings")
    .select("avg_star_rating, avg_difficulty_rating, rating_count")
    .eq("id", mapId)
    .single();

  if (mapErr) {
    if (mapErr.code === "PGRST116") {
      return NextResponse.json({ error: "Map not found" }, { status: 404 });
    }
    return NextResponse.json({ error: mapErr.message }, { status: 500 });
  }

  let userRating = null;
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: rating } = await supabase
      .from("ratings")
      .select("star_rating, difficulty_rating")
      .eq("map_id", mapId)
      .eq("user_id", user.id)
      .single();

    userRating = rating;
  }

  return NextResponse.json({
    avg_star_rating: map.avg_star_rating,
    avg_difficulty_rating: map.avg_difficulty_rating,
    rating_count: map.rating_count,
    userRating,
  });
}
