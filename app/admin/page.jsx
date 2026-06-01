"use client";

import { useState, useEffect, useCallback } from "react";
import styled from "styled-components";

/* ── Layout ─────────────────────────────────────────────── */
const Page = styled.div`
  max-width: 960px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
`;

const PageTitle = styled.h1`
  font-size: 1.5rem;
  font-weight: 700;
  color: ${({ theme }) => theme.text};
  margin: 0 0 0.25rem;
`;

const PageSubtitle = styled.p`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.textSecondary};
  margin: 0 0 1.5rem;
`;

/* ── Tabs ───────────────────────────────────────────────── */
const TabRow = styled.div`
  display: flex;
  gap: 0.25rem;
  margin-bottom: 1.5rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const Tab = styled.button`
  padding: 0.6rem 1rem;
  font-size: 0.85rem;
  font-weight: 500;
  background: none;
  border: none;
  border-bottom: 2px solid
    ${({ $active, theme }) => ($active ? theme.accent : "transparent")};
  color: ${({ $active, theme }) =>
    $active ? theme.accent : theme.textSecondary};
  cursor: pointer;
  transition: color 0.15s ease;

  &:hover {
    color: ${({ theme }) => theme.text};
  }
`;

/* ── Table ──────────────────────────────────────────────── */
const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const TableWrap = styled.div`
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
`;

const Th = styled.th`
  text-align: left;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: ${({ theme }) => theme.textSecondary};
  padding: 0.6rem 0.75rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const Td = styled.td`
  font-size: 0.85rem;
  color: ${({ theme }) => theme.text};
  padding: 0.75rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  vertical-align: middle;
`;

const Row = styled.tr`
  &:hover {
    background: ${({ theme }) =>
      theme.name === "dark" ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)"};
  }
`;

/* ── Checkbox ───────────────────────────────────────────── */
const Checkbox = styled.input.attrs({ type: "checkbox" })`
  accent-color: ${({ theme }) => theme.accent};
  width: 16px;
  height: 16px;
  cursor: pointer;
`;

/* ── Status chip ────────────────────────────────────────── */
const StatusChip = styled.span`
  display: inline-block;
  font-size: 0.7rem;
  font-weight: 600;
  padding: 0.15rem 0.55rem;
  border-radius: 9999px;
  background: ${({ $status, theme }) => {
    if ($status === "approved") return theme.success + "1a";
    if ($status === "rejected") return theme.danger + "1a";
    return theme.warning + "1a";
  }};
  color: ${({ $status, theme }) => {
    if ($status === "approved") return theme.success;
    if ($status === "rejected") return theme.danger;
    return theme.warning;
  }};
`;

/* ── Action buttons ─────────────────────────────────────── */
const BtnGroup = styled.div`
  display: flex;
  gap: 0.35rem;
`;

const SmallBtn = styled.button`
  padding: 0.3rem 0.6rem;
  border-radius: 8px;
  border: none;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.15s ease;
  color: #fff;

  background: ${({ $variant, theme }) => {
    if ($variant === "approve") return theme.success;
    if ($variant === "reject") return theme.danger;
    if ($variant === "edit") return theme.accent;
    return theme.content3;
  }};

  &:hover {
    opacity: 0.85;
  }
  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

const BulkBar = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.65rem 1rem;
  margin-bottom: 1rem;
  border-radius: 12px;
  background: ${({ theme }) => theme.content2};
  border: 1px solid ${({ theme }) => theme.border};
  font-size: 0.85rem;
  color: ${({ theme }) => theme.text};
`;

/* ── Inline edit modal ──────────────────────────────────── */
const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
`;

const Modal = styled.div`
  background: ${({ theme }) => theme.bgCard};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 16px;
  padding: 1.75rem;
  width: 100%;
  max-width: 480px;
`;

const ModalTitle = styled.h3`
  font-size: 1.1rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
  margin: 0 0 1.25rem;
`;

const FieldGroup = styled.div`
  margin-bottom: 1rem;
`;

const Label = styled.label`
  display: block;
  font-size: 0.8rem;
  font-weight: 500;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 0.25rem;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.5rem 0.75rem;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) =>
    theme.name === "dark" ? "#27272a" : "#fafafa"};
  color: ${({ theme }) => theme.text};
  font-size: 0.85rem;
  outline: none;
  &:focus {
    border-color: ${({ theme }) => theme.accent};
  }
`;

const ModalActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1.25rem;
`;

const ModalBtn = styled.button`
  padding: 0.45rem 1rem;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.border};
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  background: ${({ $primary, theme }) =>
    $primary ? theme.accent : "transparent"};
  color: ${({ $primary, theme }) => ($primary ? "#fff" : theme.text)};

  &:hover {
    opacity: 0.85;
  }
  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

/* ── Feedback ───────────────────────────────────────────── */
const ErrorAlert = styled.div`
  padding: 0.65rem 0.85rem;
  border-radius: 10px;
  background: ${({ theme }) => theme.danger + "1a"};
  color: ${({ theme }) => theme.danger};
  font-size: 0.85rem;
  margin-bottom: 1rem;
`;

const Empty = styled.p`
  text-align: center;
  color: ${({ theme }) => theme.textSecondary};
  padding: 3rem 0;
  font-size: 0.9rem;
`;

/* ── Component ──────────────────────────────────────────── */
const TABS = ["pending", "approved", "rejected"];

export default function AdminPage() {
  const [tab, setTab] = useState("pending");
  const [maps, setMaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(new Set());
  const [acting, setActing] = useState(new Set());
  const [editMap, setEditMap] = useState(null);

  const fetchMaps = useCallback(async () => {
    setLoading(true);
    setError(null);
    setSelected(new Set());
    try {
      const res = await fetch(`/api/maps?status=${tab}&limit=100`);
      if (!res.ok) throw new Error("Failed to load maps");
      const body = await res.json();
      setMaps(body.maps ?? []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    fetchMaps();
  }, [fetchMaps]);

  /* ── Actions ────────────────────────────────── */
  async function patchMap(id, updates) {
    setActing((prev) => new Set(prev).add(id));
    try {
      const res = await fetch(`/api/maps/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!res.ok) {
        const b = await res.json().catch(() => ({}));
        throw new Error(b.error || "Update failed");
      }
      setMaps((prev) =>
        updates.status && updates.status !== tab
          ? prev.filter((m) => m.id !== id)
          : prev.map((m) => (m.id === id ? { ...m, ...updates } : m))
      );
      setSelected((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setActing((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }

  async function bulkAction(status) {
    const ids = [...selected];
    await Promise.all(ids.map((id) => patchMap(id, { status })));
  }

  /* ── Select helpers ─────────────────────────── */
  function toggleSelect(id) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function toggleAll() {
    if (selected.size === maps.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(maps.map((m) => m.id)));
    }
  }

  /* ── Render ─────────────────────────────────── */
  return (
    <Page>
      <PageTitle>Admin Dashboard</PageTitle>
      <PageSubtitle>Review and manage map submissions</PageSubtitle>

      <TabRow>
        {TABS.map((t) => (
          <Tab key={t} $active={tab === t} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </Tab>
        ))}
      </TabRow>

      {error && <ErrorAlert>⚠ {error}</ErrorAlert>}

      {selected.size > 0 && (
        <BulkBar>
          <span>{selected.size} selected</span>
          {tab !== "approved" && (
            <SmallBtn $variant="approve" onClick={() => bulkAction("approved")}>
              Approve All
            </SmallBtn>
          )}
          {tab !== "rejected" && (
            <SmallBtn $variant="reject" onClick={() => bulkAction("rejected")}>
              Reject All
            </SmallBtn>
          )}
        </BulkBar>
      )}

      {loading ? (
        <Empty>Loading…</Empty>
      ) : maps.length === 0 ? (
        <Empty>
          {tab === "pending" ? "🎉 No pending submissions — all caught up!" :
           tab === "rejected" ? "No rejected maps." :
           "No approved maps yet."}
        </Empty>
      ) : (
        <TableWrap>
        <Table>
          <thead>
            <tr>
              <Th style={{ width: 36 }}>
                <Checkbox
                  checked={selected.size === maps.length}
                  onChange={toggleAll}
                />
              </Th>
              <Th>Title</Th>
              <Th>Artist</Th>
              <Th>Creator</Th>
              <Th>Diff</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {maps.map((m) => (
              <Row key={m.id}>
                <Td>
                  <Checkbox
                    checked={selected.has(m.id)}
                    onChange={() => toggleSelect(m.id)}
                  />
                </Td>
                <Td>{m.title}</Td>
                <Td>{m.artist}</Td>
                <Td>{m.creator}</Td>
                <Td>{m.suggested_difficulty}</Td>
                <Td>
                  <StatusChip $status={m.status}>{m.status}</StatusChip>
                </Td>
                <Td>
                  <BtnGroup>
                    {m.status !== "approved" && (
                      <SmallBtn
                        $variant="approve"
                        disabled={acting.has(m.id)}
                        onClick={() => patchMap(m.id, { status: "approved" })}
                      >
                        Approve
                      </SmallBtn>
                    )}
                    {m.status !== "rejected" && (
                      <SmallBtn
                        $variant="reject"
                        disabled={acting.has(m.id)}
                        onClick={() => patchMap(m.id, { status: "rejected" })}
                      >
                        Reject
                      </SmallBtn>
                    )}
                    <SmallBtn
                      $variant="edit"
                      onClick={() =>
                        setEditMap({
                          id: m.id,
                          title: m.title,
                          artist: m.artist,
                          creator: m.creator,
                          suggested_difficulty: m.suggested_difficulty,
                        })
                      }
                    >
                      Edit
                    </SmallBtn>
                  </BtnGroup>
                </Td>
              </Row>
            ))}
          </tbody>
        </Table>
        </TableWrap>
      )}

      {/* ── Edit modal ──────────────────────────── */}
      {editMap && (
        <EditModal
          map={editMap}
          onClose={() => setEditMap(null)}
          onSave={async (updates) => {
            await patchMap(editMap.id, updates);
            setEditMap(null);
          }}
        />
      )}
    </Page>
  );
}

/* ── Edit Modal sub-component ───────────────────────────── */
function EditModal({ map, onClose, onSave }) {
  const [title, setTitle] = useState(map.title);
  const [artist, setArtist] = useState(map.artist);
  const [creator, setCreator] = useState(map.creator);
  const [difficulty, setDifficulty] = useState(map.suggested_difficulty);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    await onSave({ title, artist, creator, suggested_difficulty: difficulty });
    setSaving(false);
  }

  return (
    <Overlay onClick={onClose} onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <Modal role="dialog" aria-modal="true" aria-label="Edit Map" onClick={(e) => e.stopPropagation()}>
        <ModalTitle>Edit Map</ModalTitle>
        <FieldGroup>
          <Label>Title</Label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        </FieldGroup>
        <FieldGroup>
          <Label>Artist</Label>
          <Input value={artist} onChange={(e) => setArtist(e.target.value)} />
        </FieldGroup>
        <FieldGroup>
          <Label>Creator</Label>
          <Input value={creator} onChange={(e) => setCreator(e.target.value)} />
        </FieldGroup>
        <FieldGroup>
          <Label>Suggested Difficulty (1–10)</Label>
          <Input
            type="number"
            min={1}
            max={10}
            value={difficulty}
            onChange={(e) => setDifficulty(Number(e.target.value))}
          />
        </FieldGroup>
        <ModalActions>
          <ModalBtn onClick={onClose}>Cancel</ModalBtn>
          <ModalBtn $primary disabled={saving} onClick={handleSave}>
            {saving ? "Saving…" : "Save"}
          </ModalBtn>
        </ModalActions>
      </Modal>
    </Overlay>
  );
}
