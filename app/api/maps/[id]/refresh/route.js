import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

const GITHUB_RAW_PATTERN =
  /^https:\/\/raw\.githubusercontent\.com\/.+\.txt$/i;

export async function POST(request, { params }) {
  const { id } = await params;

  if (!id) {
    return NextResponse.json({ error: "Map ID is required" }, { status: 400 });
  }

  const supabase = await createClient();

  const { data: map, error: mapErr } = await supabase
    .from("maps")
    .select("id, github_raw_url, storage_path")
    .eq("id", id)
    .single();

  if (mapErr || !map) {
    return NextResponse.json({ error: "Map not found" }, { status: 404 });
  }

  if (!map.github_raw_url) {
    return NextResponse.json(
      { error: "This map has no GitHub URL to refresh from" },
      { status: 400 }
    );
  }

  if (!GITHUB_RAW_PATTERN.test(map.github_raw_url)) {
    return NextResponse.json(
      { error: "Invalid GitHub raw URL" },
      { status: 400 }
    );
  }

  let content;
  try {
    const res = await fetch(map.github_raw_url, {
      headers: { Accept: "text/plain" },
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `GitHub returned ${res.status}` },
        { status: 502 }
      );
    }

    content = await res.text();
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to fetch from GitHub" },
      { status: 502 }
    );
  }

  const { error: updateErr } = await supabase
    .from("maps")
    .update({
      cached_content: content,
      cached_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (updateErr) {
    return NextResponse.json({ error: updateErr.message }, { status: 500 });
  }

  return NextResponse.json({
    cached_content: content,
    cached_at: new Date().toISOString(),
  });
}
