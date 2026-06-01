import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rateLimit";
import { sanitizeText } from "@/lib/sanitize";

export async function GET(request) {
  const { searchParams } = new URL(request.url);

  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20", 10)));
  const sort = searchParams.get("sort") || "newest";
  const search = searchParams.get("search") || "";
  const diffMin = parseInt(searchParams.get("diffMin") || "1", 10);
  const diffMax = parseInt(searchParams.get("diffMax") || "10", 10);

  const offset = (page - 1) * limit;

  const supabase = await createClient();

  const statusParam = searchParams.get("status");
  let filterStatus = "approved";

  if (statusParam && ["pending", "approved", "rejected"].includes(statusParam)) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: profile } = await supabase
        .from("user_profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profile?.role === "admin") {
        filterStatus = statusParam;
      }
    }
  }

  let query = supabase
    .from("maps_with_ratings")
    .select(
      `
      id,
      title,
      artist,
      creator,
      github_raw_url,
      storage_path,
      suggested_difficulty,
      copy_count,
      status,
      submitted_by,
      created_at,
      avg_star_rating,
      avg_difficulty_rating,
      rating_count
    `,
      { count: "exact" }
    )
    .eq("status", filterStatus)
    .gte("suggested_difficulty", diffMin)
    .lte("suggested_difficulty", diffMax);

  if (search.trim()) {
    query = query.textSearch("search_vector", search.trim(), {
      type: "websearch",
    });
  }

  switch (sort) {
    case "top_rated":
      query = query.order("avg_star_rating", { ascending: false, nullsFirst: false });
      break;
    case "most_copied":
      query = query.order("copy_count", { ascending: false });
      break;
    case "difficulty":
      query = query.order("suggested_difficulty", { ascending: true });
      break;
    case "newest":
    default:
      query = query.order("created_at", { ascending: false });
      break;
  }

  query = query.range(offset, offset + limit - 1);

  const { data, error, count } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    maps: data,
    page,
    limit,
    total: count,
    totalPages: Math.ceil((count || 0) / limit),
  });
}

const GITHUB_RAW_PATTERN =
  /^https:\/\/raw\.githubusercontent\.com\/.+\.txt$/i;

const MAX_FILE_SIZE = 1024 * 1024;

export async function POST(request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }

  const { allowed, retryAfterMs } = rateLimit(`maps:${user.id}`, { maxRequests: 10, windowMs: 3600_000 });
  if (!allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Try again later." },
      { status: 429, headers: { "Retry-After": String(Math.ceil(retryAfterMs / 1000)) } }
    );
  }

  const contentType = request.headers.get("content-type") || "";
  let title, artist, creator, suggested_difficulty, github_raw_url;
  let file = null;

  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    title = formData.get("title")?.toString().trim();
    artist = formData.get("artist")?.toString().trim();
    creator = formData.get("creator")?.toString().trim();
    suggested_difficulty = parseInt(formData.get("suggested_difficulty"), 10);
    github_raw_url = formData.get("github_raw_url")?.toString().trim() || null;
    file = formData.get("file");
    if (file && typeof file === "string") file = null;
  } else {
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 }
      );
    }
    title = body.title?.trim();
    artist = body.artist?.trim();
    creator = body.creator?.trim();
    suggested_difficulty = parseInt(body.suggested_difficulty, 10);
    github_raw_url = body.github_raw_url?.trim() || null;
  }

  title = sanitizeText(title);
  artist = sanitizeText(artist);
  creator = sanitizeText(creator);

  if (!title || !artist || !creator) {
    return NextResponse.json(
      { error: "title, artist, and creator are required" },
      { status: 400 }
    );
  }

  if (
    !Number.isInteger(suggested_difficulty) ||
    suggested_difficulty < 1 ||
    suggested_difficulty > 10
  ) {
    return NextResponse.json(
      { error: "suggested_difficulty must be an integer between 1 and 10" },
      { status: 400 }
    );
  }

  if (!github_raw_url && !file) {
    return NextResponse.json(
      { error: "Either a GitHub raw URL or a .txt file upload is required" },
      { status: 400 }
    );
  }

  let cached_content = null;
  let storage_path = null;

  if (github_raw_url) {
    if (!GITHUB_RAW_PATTERN.test(github_raw_url)) {
      return NextResponse.json(
        {
          error:
            "Invalid GitHub URL. Must be a raw.githubusercontent.com .txt link",
        },
        { status: 400 }
      );
    }

    try {
      const ghRes = await fetch(github_raw_url, {
        headers: { Accept: "text/plain" },
        signal: AbortSignal.timeout(10000),
      });

      if (!ghRes.ok) {
        return NextResponse.json(
          { error: `GitHub URL returned status ${ghRes.status}` },
          { status: 400 }
        );
      }

      cached_content = await ghRes.text();
    } catch {
      return NextResponse.json(
        { error: "Failed to fetch content from GitHub URL" },
        { status: 400 }
      );
    }
  }

  if (file && file.size > 0) {
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "File size exceeds 1 MB limit" },
        { status: 400 }
      );
    }

    if (!file.name?.endsWith(".txt")) {
      return NextResponse.json(
        { error: "Only .txt files are allowed" },
        { status: 400 }
      );
    }

    const fileContent = await file.text();

    if (!cached_content) {
      cached_content = fileContent;
    }

    const fileName = `${user.id}/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const { error: uploadErr } = await supabase.storage
      .from("map-sheets")
      .upload(fileName, file, {
        contentType: "text/plain",
        upsert: false,
      });

    if (uploadErr) {
      return NextResponse.json(
        { error: "Failed to upload file: " + uploadErr.message },
        { status: 500 }
      );
    }

    storage_path = fileName;
  }

  const { data: newMap, error: insertErr } = await supabase
    .from("maps")
    .insert({
      title,
      artist,
      creator,
      github_raw_url: github_raw_url || null,
      storage_path,
      cached_content,
      cached_at: cached_content ? new Date().toISOString() : null,
      suggested_difficulty,
      submitted_by: user.id,
      status: "pending",
    })
    .select(
      "id, title, artist, creator, suggested_difficulty, status, created_at"
    )
    .single();

  if (insertErr) {
    return NextResponse.json({ error: insertErr.message }, { status: 500 });
  }

  return NextResponse.json({ map: newMap }, { status: 201 });
}
