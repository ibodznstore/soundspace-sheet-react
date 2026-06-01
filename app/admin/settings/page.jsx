"use client";

import { useState, useEffect } from "react";
import styled from "styled-components";

/* ── Layout ─────────────────────────────────────────────── */
const Page = styled.div`
  max-width: 640px;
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
  margin: 0 0 1.75rem;
`;

/* ── Card sections ──────────────────────────────────────── */
const Section = styled.div`
  background: ${({ theme }) => theme.bgCard};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 14px;
  padding: 1.5rem;
  margin-bottom: 1.25rem;
`;

const SectionTitle = styled.h2`
  font-size: 1rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
  margin: 0 0 1rem;
`;

/* ── Form fields ────────────────────────────────────────── */
const FieldRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.6rem 0;

  & + & {
    border-top: 1px solid ${({ theme }) => theme.border};
  }
`;

const FieldLabel = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
`;

const LabelText = styled.span`
  font-size: 0.875rem;
  font-weight: 500;
  color: ${({ theme }) => theme.text};
`;

const LabelHint = styled.span`
  font-size: 0.75rem;
  color: ${({ theme }) => theme.textSecondary};
`;

/* ── Toggle ─────────────────────────────────────────────── */
const Toggle = styled.button`
  width: 44px;
  height: 24px;
  border-radius: 12px;
  border: none;
  cursor: pointer;
  position: relative;
  transition: background 0.2s ease;
  background: ${({ $on, theme }) => ($on ? theme.success : theme.content3)};
  flex-shrink: 0;

  &::after {
    content: "";
    position: absolute;
    top: 3px;
    left: ${({ $on }) => ($on ? "23px" : "3px")};
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #fff;
    transition: left 0.2s ease;
  }
`;

/* ── Input ──────────────────────────────────────────────── */
const Input = styled.input`
  width: 100px;
  padding: 0.4rem 0.6rem;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) =>
    theme.name === "dark" ? "#27272a" : "#fafafa"};
  color: ${({ theme }) => theme.text};
  font-size: 0.85rem;
  text-align: right;
  outline: none;
  &:focus {
    border-color: ${({ theme }) => theme.accent};
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: 0.5rem 0.75rem;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) =>
    theme.name === "dark" ? "#27272a" : "#fafafa"};
  color: ${({ theme }) => theme.text};
  font-size: 0.85rem;
  outline: none;
  resize: vertical;
  min-height: 60px;
  font-family: inherit;
  &:focus {
    border-color: ${({ theme }) => theme.accent};
  }
`;

const FullWidthField = styled.div`
  padding: 0.6rem 0;

  & + & {
    border-top: 1px solid ${({ theme }) => theme.border};
  }
`;

const FieldTop = styled.div`
  margin-bottom: 0.5rem;
`;

/* ── Difficulty labels grid ─────────────────────────────── */
const LabelsGrid = styled.div`
  display: grid;
  grid-template-columns: 40px 1fr;
  gap: 0.35rem 0.75rem;
  align-items: center;
`;

const LabelNum = styled.span`
  font-size: 0.8rem;
  font-weight: 600;
  color: ${({ theme }) => theme.accent};
  text-align: center;
`;

const LabelInput = styled.input`
  width: 100%;
  padding: 0.35rem 0.6rem;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) =>
    theme.name === "dark" ? "#27272a" : "#fafafa"};
  color: ${({ theme }) => theme.text};
  font-size: 0.8rem;
  outline: none;
  &:focus {
    border-color: ${({ theme }) => theme.accent};
  }
`;

/* ── Buttons ────────────────────────────────────────────── */
const SaveButton = styled.button`
  width: 100%;
  padding: 0.65rem 1.25rem;
  border-radius: 12px;
  border: none;
  background: ${({ theme }) => theme.accent};
  color: #fff;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, opacity 0.15s ease;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.accentHover};
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

/* ── Feedback ───────────────────────────────────────────── */
const Alert = styled.div`
  padding: 0.65rem 0.85rem;
  border-radius: 10px;
  font-size: 0.85rem;
  margin-bottom: 1rem;
  background: ${({ $type, theme }) =>
    $type === "success" ? theme.success + "1a" : theme.danger + "1a"};
  color: ${({ $type, theme }) =>
    $type === "success" ? theme.success : theme.danger};
`;

const LoadingText = styled.p`
  text-align: center;
  color: ${({ theme }) => theme.textSecondary};
  padding: 3rem 0;
`;

/* ── Component ──────────────────────────────────────────── */
export default function AdminSettingsPage() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/settings");
        if (!res.ok) throw new Error("Failed to load settings");
        const body = await res.json();
        setSettings(body.settings);
      } catch (err) {
        setFeedback({ type: "error", text: err.message });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleSave() {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (!res.ok) {
        const b = await res.json().catch(() => ({}));
        throw new Error(b.error || "Save failed");
      }
      setFeedback({ type: "success", text: "Settings saved." });
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  }

  function update(key, value) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  function updateLabel(num, value) {
    setSettings((prev) => ({
      ...prev,
      difficulty_labels: { ...prev.difficulty_labels, [num]: value },
    }));
  }

  if (loading) return <LoadingText>Loading settings…</LoadingText>;
  if (!settings)
    return <LoadingText>Unable to load settings.</LoadingText>;

  return (
    <Page>
      <PageTitle>Site Settings</PageTitle>
      <PageSubtitle>Configure global site behavior</PageSubtitle>

      {feedback && (
        <Alert $type={feedback.type}>
          {feedback.type === "error" ? "⚠" : "✓"} {feedback.text}
        </Alert>
      )}

      {/* ── General ──────────────────────────────── */}
      <Section>
        <SectionTitle>General</SectionTitle>

        <FieldRow>
          <FieldLabel>
            <LabelText>Submissions Open</LabelText>
            <LabelHint>Allow users to submit new maps</LabelHint>
          </FieldLabel>
          <Toggle
            $on={settings.submissions_open}
            onClick={() => update("submissions_open", !settings.submissions_open)}
          />
        </FieldRow>

        <FieldRow>
          <FieldLabel>
            <LabelText>Auto-cache on Submit</LabelText>
            <LabelHint>Fetch and cache map data automatically</LabelHint>
          </FieldLabel>
          <Toggle
            $on={settings.auto_cache_on_submit}
            onClick={() =>
              update("auto_cache_on_submit", !settings.auto_cache_on_submit)
            }
          />
        </FieldRow>
      </Section>

      {/* ── Limits ───────────────────────────────── */}
      <Section>
        <SectionTitle>Limits</SectionTitle>

        <FieldRow>
          <FieldLabel>
            <LabelText>Max File Size</LabelText>
            <LabelHint>Maximum .txt upload size in bytes</LabelHint>
          </FieldLabel>
          <Input
            type="number"
            min={1024}
            value={settings.max_file_size_bytes}
            onChange={(e) =>
              update("max_file_size_bytes", Number(e.target.value))
            }
          />
        </FieldRow>

        <FieldRow>
          <FieldLabel>
            <LabelText>Rate Limit</LabelText>
            <LabelHint>Max submissions per user per hour</LabelHint>
          </FieldLabel>
          <Input
            type="number"
            min={1}
            value={settings.rate_limit_submissions_per_hour}
            onChange={(e) =>
              update(
                "rate_limit_submissions_per_hour",
                Number(e.target.value)
              )
            }
          />
        </FieldRow>
      </Section>

      {/* ── Featured & Banner ────────────────────── */}
      <Section>
        <SectionTitle>Display</SectionTitle>

        <FullWidthField>
          <FieldTop>
            <LabelText>Featured Map IDs</LabelText>
            <br />
            <LabelHint>
              Comma-separated UUIDs of maps to pin at the top
            </LabelHint>
          </FieldTop>
          <TextArea
            value={(settings.featured_map_ids || []).join(", ")}
            onChange={(e) =>
              update(
                "featured_map_ids",
                e.target.value
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
              )
            }
          />
        </FullWidthField>

        <FullWidthField>
          <FieldTop>
            <LabelText>Announcement Banner</LabelText>
            <br />
            <LabelHint>
              Optional text shown site-wide (leave empty to hide)
            </LabelHint>
          </FieldTop>
          <TextArea
            value={settings.announcement_banner || ""}
            onChange={(e) => update("announcement_banner", e.target.value)}
          />
        </FullWidthField>
      </Section>

      {/* ── Difficulty Labels ────────────────────── */}
      <Section>
        <SectionTitle>Difficulty Labels</SectionTitle>
        <LabelHint style={{ marginBottom: "0.75rem", display: "block" }}>
          Map numeric difficulty values to display labels
        </LabelHint>
        <LabelsGrid>
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <LabelsGridRow
              key={n}
              n={n}
              value={settings.difficulty_labels?.[String(n)] || ""}
              onChange={(v) => updateLabel(String(n), v)}
            />
          ))}
        </LabelsGrid>
      </Section>

      <SaveButton disabled={saving} onClick={handleSave}>
        {saving ? "Saving…" : "Save Settings"}
      </SaveButton>
    </Page>
  );
}

/* ── Difficulty label row ───────────────────────────────── */
function LabelsGridRow({ n, value, onChange }) {
  return (
    <>
      <LabelNum>{n}</LabelNum>
      <LabelInput
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={`Label for ${n}`}
      />
    </>
  );
}
