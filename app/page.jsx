"use client";

import { useState, useEffect, useCallback } from "react";
import styled from "styled-components";
import MapCard from "@/components/MapCard";
import MapGrid from "@/components/MapGrid";
import RatingModal from "@/components/RatingModal";
import { SkeletonGrid } from "@/components/SkeletonCard";
import { copyToClipboard } from "@/lib/clipboard";
import { useUser } from "@/lib/useUser";
import { useToast } from "@/components/Toast";

/* ── Layout ─────────────────────────────────────────────── */
const Page = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 2rem 3rem;

  @media (max-width: 640px) {
    padding: 1.25rem 1rem 2rem;
  }
`;

const PageTitle = styled.h1`
  font-size: 1.5rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
  margin: 0 0 1.25rem;
`;

/* ── Toolbar ────────────────────────────────────────────── */
const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: center;
  margin-bottom: 1.25rem;
`;

const SearchInput = styled.input`
  flex: 1;
  min-width: 200px;
  padding: 0.55rem 0.85rem;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => (theme.name === "dark" ? "#18181b" : "#fafafa")};
  color: ${({ theme }) => theme.text};
  font-size: 0.875rem;
  outline: none;
  transition: border-color 0.15s ease;

  &::placeholder {
    color: ${({ theme }) => theme.textSecondary};
  }
  &:focus {
    border-color: ${({ theme }) => theme.accent};
  }
`;

const Select = styled.select`
  padding: 0.55rem 0.75rem;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => (theme.name === "dark" ? "#18181b" : "#fafafa")};
  color: ${({ theme }) => theme.text};
  font-size: 0.875rem;
  outline: none;
  cursor: pointer;

  &:focus {
    border-color: ${({ theme }) => theme.accent};
  }
`;

const DifficultyFilter = styled.div`
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.8rem;
  color: ${({ theme }) => theme.textSecondary};
`;

const SmallSelect = styled(Select)`
  padding: 0.45rem 0.5rem;
  font-size: 0.8rem;
  min-width: 52px;
`;

/* ── Pagination ─────────────────────────────────────────── */
const PaginationRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-top: 1.75rem;
`;

const PageButton = styled.button`
  padding: 0.45rem 0.85rem;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ $active, theme }) =>
    $active ? theme.accent : "transparent"};
  color: ${({ $active, theme }) => ($active ? "#fff" : theme.textSecondary)};
  font-size: 0.8rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;

  &:hover:not(:disabled) {
    background: ${({ $active, theme }) =>
      $active ? theme.accentHover : theme.name === "dark" ? "#27272a" : "#f4f4f5"};
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

const PageInfo = styled.span`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.textSecondary};
`;

/* ── Loading state ──────────────────────────────────────── */
const LoadingWrap = styled.div`
  text-align: center;
  padding: 3rem 1rem;
  color: ${({ theme }) => theme.textSecondary};
  font-size: 0.95rem;
`;

const ErrorMsg = styled.div`
  text-align: center;
  padding: 2rem 1rem;
  color: ${({ theme }) => theme.danger};
  font-size: 0.9rem;
`;

/* ── Component ──────────────────────────────────────────── */
export default function Home() {
  const { user, profile } = useUser();
  const toast = useToast();
  const [maps, setMaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [prefsApplied, setPrefsApplied] = useState(false);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [diffMin, setDiffMin] = useState(1);
  const [diffMax, setDiffMax] = useState(10);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [rawLoadingId, setRawLoadingId] = useState(null);
  const [refreshLoadingId, setRefreshLoadingId] = useState(null);
  const [copyLinkLoadingId, setCopyLinkLoadingId] = useState(null);

  const [ratingMap, setRatingMap] = useState(null);
  const [existingRating, setExistingRating] = useState(null);

  const limit = profile?.cards_per_page || 20;
  const compactMode = profile?.compact_mode || false;
  const difficultyDisplay = profile?.difficulty_display || "number";

  useEffect(() => {
    if (prefsApplied || !profile) return;
    if (profile.default_sort && profile.default_sort !== sort) {
      setSort(profile.default_sort);
    }
    setPrefsApplied(true);
  }, [profile]);

  const fetchMaps = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        sort,
        diffMin: String(diffMin),
        diffMax: String(diffMax),
      });
      if (search.trim()) params.set("search", search.trim());

      const res = await fetch(`/api/maps?${params}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Failed to load maps");
      }
      const data = await res.json();
      setMaps(data.maps || []);
      setTotalPages(data.totalPages || 1);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, sort, search, diffMin, diffMax]);

  useEffect(() => {
    fetchMaps();
  }, [fetchMaps]);

  function handleSearchKeyDown(e) {
    if (e.key === "Enter") {
      setPage(1);
    }
  }

  function handleSortChange(e) {
    setSort(e.target.value);
    setPage(1);
  }

  function handleDiffMinChange(e) {
    setDiffMin(Number(e.target.value));
    setPage(1);
  }

  function handleDiffMaxChange(e) {
    setDiffMax(Number(e.target.value));
    setPage(1);
  }

  async function handleCopyRaw(map) {
    setRawLoadingId(map.id);
    try {
      let content = map.cached_content;

      if (!content && map.github_raw_url) {
        const refreshRes = await fetch(`/api/maps/${map.id}/refresh`, {
          method: "POST",
        });
        if (!refreshRes.ok) throw new Error("Failed to refresh map content");
        const refreshData = await refreshRes.json();
        content = refreshData.cached_content;
      }

      if (!content) throw new Error("No map content available");

      await copyToClipboard(content);
      toast.success("Map data copied to clipboard");

      const copyRes = await fetch(`/api/maps/${map.id}/copy`, {
        method: "POST",
      });
      if (copyRes.ok) {
        const { copy_count } = await copyRes.json();
        setMaps((prev) =>
          prev.map((m) => (m.id === map.id ? { ...m, copy_count, cached_content: content } : m))
        );
      }
    } catch (err) {
      toast.error(err.message || "Failed to copy map data");
    } finally {
      setRawLoadingId(null);
    }
  }

  async function handleRefresh(map) {
    setRefreshLoadingId(map.id);
    try {
      const res = await fetch(`/api/maps/${map.id}/refresh`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to refresh");
      const { cached_content, cached_at } = await res.json();
      setMaps((prev) =>
        prev.map((m) =>
          m.id === map.id ? { ...m, cached_content, cached_at } : m
        )
      );
      toast.success("Cache refreshed");
    } catch (err) {
      toast.error(err.message || "Failed to refresh cache");
    } finally {
      setRefreshLoadingId(null);
    }
  }

  async function handleCopyLink(map) {
    if (!map.github_raw_url) return;
    setCopyLinkLoadingId(map.id);
    try {
      await copyToClipboard(map.github_raw_url);
      toast.success("Link copied to clipboard");

      const copyRes = await fetch(`/api/maps/${map.id}/copy`, {
        method: "POST",
      });
      if (copyRes.ok) {
        const { copy_count } = await copyRes.json();
        setMaps((prev) =>
          prev.map((m) => (m.id === map.id ? { ...m, copy_count } : m))
        );
      }
    } catch (err) {
      toast.error(err.message || "Failed to copy link");
    } finally {
      setCopyLinkLoadingId(null);
    }
  }

  async function handleOpenRate(map) {
    if (!user) return;
    try {
      const res = await fetch(`/api/ratings/${map.id}`);
      if (res.ok) {
        const data = await res.json();
        setExistingRating(data.userRating);
      }
    } catch {
      setExistingRating(null);
    }
    setRatingMap(map);
  }

  async function handleSubmitRating(ratingData) {
    const res = await fetch("/api/ratings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ratingData),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || "Failed to submit rating");
    }

    const { aggregates } = await res.json();

    if (aggregates) {
      setMaps((prev) =>
        prev.map((m) =>
          m.id === ratingData.map_id
            ? {
                ...m,
                avg_star_rating: aggregates.avg_star_rating,
                avg_difficulty_rating: aggregates.avg_difficulty_rating,
                rating_count: aggregates.rating_count,
              }
            : m
        )
      );
    }

    setRatingMap(null);
    setExistingRating(null);
  }

  const diffOptions = Array.from({ length: 10 }, (_, i) => i + 1);

  function getPageNumbers() {
    const pages = [];
    const start = Math.max(1, page - 2);
    const end = Math.min(totalPages, page + 2);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }

  return (
    <Page>
      <PageTitle>Sheet Library</PageTitle>

      <Toolbar role="search" aria-label="Filter maps">
        <SearchInput
          type="text"
          placeholder="Search maps…"
          aria-label="Search maps"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={handleSearchKeyDown}
        />

        <Select value={sort} onChange={handleSortChange} aria-label="Sort order">
          <option value="newest">Newest</option>
          <option value="top_rated">Top Rated</option>
          <option value="most_copied">Most Copied</option>
          <option value="difficulty">Difficulty</option>
        </Select>

        <DifficultyFilter>
          Diff
          <SmallSelect value={diffMin} onChange={handleDiffMinChange} aria-label="Minimum difficulty">
            {diffOptions.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </SmallSelect>
          –
          <SmallSelect value={diffMax} onChange={handleDiffMaxChange} aria-label="Maximum difficulty">
            {diffOptions.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </SmallSelect>
        </DifficultyFilter>
      </Toolbar>

      {loading ? (
        <MapGrid compact={compactMode}>
          <SkeletonGrid count={limit} compact={compactMode} />
        </MapGrid>
      ) : error ? (
        <ErrorMsg>{error}</ErrorMsg>
      ) : (
        <>
          <MapGrid
            compact={compactMode}
            emptyMessage={search.trim() ? "No maps match your search" : "No maps yet"}
            emptyHint={search.trim() ? "Try a different search term or clear filters." : "Be the first to submit a map!"}
          >
            {maps.map((m) => (
              <MapCard
                key={m.id}
                map={m}
                compact={compactMode}
                difficultyDisplay={difficultyDisplay}
                onCopyLink={handleCopyLink}
                copyLoading={copyLinkLoadingId === m.id}
                onCopyRaw={handleCopyRaw}
                rawLoading={rawLoadingId === m.id}
                onRate={handleOpenRate}
                onRefresh={handleRefresh}
                refreshLoading={refreshLoadingId === m.id}
              />
            ))}
          </MapGrid>

          {totalPages > 1 && (
            <PaginationRow role="navigation" aria-label="Pagination">
              <PageButton
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                ‹ Prev
              </PageButton>

              {getPageNumbers().map((n) => (
                <PageButton
                  key={n}
                  $active={n === page}
                  onClick={() => setPage(n)}
                >
                  {n}
                </PageButton>
              ))}

              <PageButton
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next ›
              </PageButton>

              <PageInfo>
                {total} map{total !== 1 ? "s" : ""}
              </PageInfo>
            </PaginationRow>
          )}
        </>
      )}

      {ratingMap && (
        <RatingModal
          map={ratingMap}
          existingRating={existingRating}
          onClose={() => {
            setRatingMap(null);
            setExistingRating(null);
          }}
          onSubmit={handleSubmitRating}
        />
      )}
    </Page>
  );
}
