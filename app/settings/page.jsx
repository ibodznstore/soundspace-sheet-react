"use client";

import { useState, useEffect } from "react";
import styled from "styled-components";
import { useUser } from "@/lib/useUser";
import { useTheme } from "@/lib/theme";

/* ── Layout ─────────────────────────────────────────────── */
const Page = styled.div`
  max-width: 560px;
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

/* ── Field row ──────────────────────────────────────────── */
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

/* ── Select ─────────────────────────────────────────────── */
const Select = styled.select`
  padding: 0.4rem 0.6rem;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) =>
    theme.name === "dark" ? "#27272a" : "#fafafa"};
  color: ${({ theme }) => theme.text};
  font-size: 0.85rem;
  outline: none;
  cursor: pointer;
  &:focus {
    border-color: ${({ theme }) => theme.accent};
  }
`;

/* ── Number input ───────────────────────────────────────── */
const NumberInput = styled.input`
  width: 72px;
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

/* ── Button group for theme ─────────────────────────────── */
const ButtonGroup = styled.div`
  display: flex;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid ${({ theme }) => theme.border};
`;

const GroupButton = styled.button`
  padding: 0.4rem 0.65rem;
  border: none;
  font-size: 0.8rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
  background: ${({ $active, theme }) =>
    $active ? theme.accent : "transparent"};
  color: ${({ $active, theme }) => ($active ? "#fff" : theme.textSecondary)};

  &:hover:not([data-active="true"]) {
    background: ${({ theme }) =>
      theme.name === "dark" ? "#27272a" : "#f4f4f5"};
  }

  & + & {
    border-left: 1px solid ${({ theme }) => theme.border};
  }
`;

/* ── Save button ────────────────────────────────────────── */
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
export default function UserSettingsPage() {
  const { user, profile, loading: userLoading } = useUser();
  const { setMode } = useTheme();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (userLoading) return;
    if (!user) return;

    async function load() {
      try {
        const res = await fetch("/api/user/settings");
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
  }, [user, userLoading]);

  async function handleSave() {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/user/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (!res.ok) {
        const b = await res.json().catch(() => ({}));
        throw new Error(b.error || "Save failed");
      }
      const { settings: saved } = await res.json();
      setSettings(saved);
      setMode(saved.theme);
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

  if (userLoading || loading) return <LoadingText>Loading settings…</LoadingText>;
  if (!user) return <LoadingText>Please log in to view settings.</LoadingText>;
  if (!settings) return <LoadingText>Unable to load settings.</LoadingText>;

  return (
    <Page>
      <PageTitle>Settings</PageTitle>
      <PageSubtitle>Customize your browsing experience</PageSubtitle>

      {feedback && (
        <Alert $type={feedback.type}>
          {feedback.type === "error" ? "⚠" : "✓"} {feedback.text}
        </Alert>
      )}

      {/* ── Appearance ───────────────────────────── */}
      <Section>
        <SectionTitle>Appearance</SectionTitle>

        <FieldRow>
          <FieldLabel>
            <LabelText>Theme</LabelText>
            <LabelHint>Light, dark, or follow your system</LabelHint>
          </FieldLabel>
          <ButtonGroup>
            {["light", "dark", "system"].map((t) => (
              <GroupButton
                key={t}
                $active={settings.theme === t}
                onClick={() => update("theme", t)}
              >
                {t === "light" ? "☀️ Light" : t === "dark" ? "🌙 Dark" : "💻 System"}
              </GroupButton>
            ))}
          </ButtonGroup>
        </FieldRow>

        <FieldRow>
          <FieldLabel>
            <LabelText>Compact Mode</LabelText>
            <LabelHint>Smaller cards in a tighter grid</LabelHint>
          </FieldLabel>
          <Toggle
            $on={settings.compact_mode}
            onClick={() => update("compact_mode", !settings.compact_mode)}
          />
        </FieldRow>
      </Section>

      {/* ── Browsing ─────────────────────────────── */}
      <Section>
        <SectionTitle>Browsing</SectionTitle>

        <FieldRow>
          <FieldLabel>
            <LabelText>Default Sort</LabelText>
            <LabelHint>Default sort order when you open the library</LabelHint>
          </FieldLabel>
          <Select
            value={settings.default_sort}
            onChange={(e) => update("default_sort", e.target.value)}
          >
            <option value="newest">Newest</option>
            <option value="top_rated">Top Rated</option>
            <option value="most_copied">Most Copied</option>
            <option value="difficulty">Difficulty</option>
          </Select>
        </FieldRow>

        <FieldRow>
          <FieldLabel>
            <LabelText>Cards per Page</LabelText>
            <LabelHint>Number of maps shown per page (5–100)</LabelHint>
          </FieldLabel>
          <NumberInput
            type="number"
            min={5}
            max={100}
            value={settings.cards_per_page}
            onChange={(e) => update("cards_per_page", Number(e.target.value))}
          />
        </FieldRow>

        <FieldRow>
          <FieldLabel>
            <LabelText>Difficulty Display</LabelText>
            <LabelHint>Show difficulty as a number or a label</LabelHint>
          </FieldLabel>
          <Select
            value={settings.difficulty_display}
            onChange={(e) => update("difficulty_display", e.target.value)}
          >
            <option value="number">Number</option>
            <option value="label">Label</option>
          </Select>
        </FieldRow>
      </Section>

      <SaveButton disabled={saving} onClick={handleSave}>
        {saving ? "Saving…" : "Save Settings"}
      </SaveButton>
    </Page>
  );
}
