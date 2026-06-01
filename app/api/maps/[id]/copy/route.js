import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request, { params }) {
  const { id } = await params;

  if (!id) {
    return NextResponse.json({ error: "Map ID is required" }, { status: 400 });
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc("increment_copy_count", {
    map_id: id,
  });

  if (error) {
    if (error.code === "42883") {
      const { data: map, error: fetchErr } = await supabase
        .from("maps")
        .select("copy_count")
        .eq("id", id)
        .single();

      if (fetchErr) {
        return NextResponse.json({ error: "Map not found" }, { status: 404 });
      }

      const { error: updateErr } = await supabase
        .from("maps")
        .update({ copy_count: map.copy_count + 1 })
        .eq("id", id);

      if (updateErr) {
        return NextResponse.json({ error: updateErr.message }, { status: 500 });
      }

      return NextResponse.json({ copy_count: map.copy_count + 1 });
    }

    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ copy_count: data });
}
