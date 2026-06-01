"use client";

import { useState, useRef } from "react";
import styled from "styled-components";
import { useUser } from "@/lib/useUser";

/* ── Card container ─────────────────────────────────────── */
const FormCard = styled.div`
  background: ${({ theme }) => theme.bgCard};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 16px;
  padding: 2rem;
  max-width: 560px;
  width: 100%;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
`;

const FormTitle = styled.h2`
  font-size: 1.25rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
  margin: 0 0 0.25rem;
`;

const FormSubtitle = styled.p`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.textSecondary};
  margin: 0 0 1.5rem;
`;

/* ── Form fields ────────────────────────────────────────── */
const FieldGroup = styled.div`
  margin-bottom: 1.25rem;
`;

const Label = styled.label`
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: ${({ theme }) => theme.text};
  margin-bottom: 0.35rem;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.6rem 0.85rem;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) =>
    theme.name === "dark" ? "#27272a" : "#fafafa"};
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

const HelpText = styled.p`
  font-size: 0.75rem;
  color: ${({ theme }) => theme.textSecondary};
  margin-top: 0.25rem;
`;

/* ── Difficulty slider ──────────────────────────────────── */
const SliderRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const Slider = styled.input`
  flex: 1;
  accent-color: ${({ theme }) => theme.accent};
  cursor: pointer;
`;

const SliderValue = styled.span`
  font-size: 1rem;
  font-weight: 600;
  color: ${({ theme }) => theme.accent};
  min-width: 1.5rem;
  text-align: center;
`;

/* ── File upload ────────────────────────────────────────── */
const DropZone = styled.div`
  border: 2px dashed ${({ theme, $active }) =>
    $active ? theme.accent : theme.border};
  border-radius: 12px;
  padding: 1.25rem;
  text-align: center;
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
  background: ${({ theme, $active }) =>
    $active
      ? theme.accent + "0d"
      : theme.name === "dark"
        ? "#27272a"
        : "#fafafa"};

  &:hover {
    border-color: ${({ theme }) => theme.accent};
  }
`;

const DropText = styled.p`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.textSecondary};
  margin: 0;
`;

const FileName = styled.p`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.accent};
  margin: 0.35rem 0 0;
  font-weight: 500;
`;

/* ── Or divider ─────────────────────────────────────────── */
const OrDivider = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 1rem 0;
  font-size: 0.75rem;
  color: ${({ theme }) => theme.textSecondary};

  &::before,
  &::after {
    content: "";
    flex: 1;
    border-top: 1px solid ${({ theme }) => theme.border};
  }
`;

/* ── Buttons ────────────────────────────────────────────── */
const SubmitButton = styled.button`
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
  margin-top: 0.5rem;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.accentHover};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

/* ── Feedback ───────────────────────────────────────────── */
const ErrorAlert = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.75rem;
  border-radius: 12px;
  background: ${({ theme }) => theme.danger + "1a"};
  color: ${({ theme }) => theme.danger};
  font-size: 0.85rem;
  margin-bottom: 1rem;
`;

const SuccessAlert = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.75rem;
  border-radius: 12px;
  background: ${({ theme }) => theme.success + "1a"};
  color: ${({ theme }) => theme.success};
  font-size: 0.85rem;
  margin-bottom: 1rem;
`;

/* ── Component ──────────────────────────────────────────── */
export default function SubmissionForm() {
  const { user, profile } = useUser();
  const fileRef = useRef(null);

  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [creator, setCreator] = useState(
    profile?.discord_username || user?.user_metadata?.full_name || ""
  );
  const [difficulty, setDifficulty] = useState(5);
  const [githubUrl, setGithubUrl] = useState("");
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  function handleDrop(e) {
    e.preventDefault();
    setDragActive(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped?.name.endsWith(".txt")) {
      setFile(dropped);
    }
  }

  function handleFileChange(e) {
    const selected = e.target.files?.[0];
    if (selected) setFile(selected);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!title.trim() || !artist.trim() || !creator.trim()) {
      setError("Title, Artist, and Creator are required.");
      return;
    }

    if (!githubUrl.trim() && !file) {
      setError("Please provide a GitHub raw URL or upload a .txt file.");
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("artist", artist.trim());
      formData.append("creator", creator.trim());
      formData.append("suggested_difficulty", String(difficulty));
      if (githubUrl.trim()) {
        formData.append("github_raw_url", githubUrl.trim());
      }
      if (file) {
        formData.append("file", file);
      }

      const res = await fetch("/api/maps", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Submission failed");
      }

      setSuccess(true);
      setTitle("");
      setArtist("");
      setGithubUrl("");
      setFile(null);
      setDifficulty(5);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <FormCard>
      <FormTitle>Submit a Map</FormTitle>
      <FormSubtitle>
        Your submission will be reviewed before appearing in the library.
      </FormSubtitle>

      {error && <ErrorAlert>⚠ {error}</ErrorAlert>}
      {success && (
        <SuccessAlert>
          ✓ Map submitted successfully! It will appear after admin approval.
        </SuccessAlert>
      )}

      <form onSubmit={handleSubmit}>
        <FieldGroup>
          <Label htmlFor="title">Title *</Label>
          <Input
            id="title"
            type="text"
            placeholder="Song / map name"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
          />
        </FieldGroup>

        <FieldGroup>
          <Label htmlFor="artist">Artist *</Label>
          <Input
            id="artist"
            type="text"
            placeholder="Song artist"
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
            maxLength={200}
          />
        </FieldGroup>

        <FieldGroup>
          <Label htmlFor="creator">Creator *</Label>
          <Input
            id="creator"
            type="text"
            placeholder="Who charted the map"
            value={creator}
            onChange={(e) => setCreator(e.target.value)}
            maxLength={200}
          />
          <HelpText>Defaults to your Discord username</HelpText>
        </FieldGroup>

        <FieldGroup>
          <Label>Suggested Difficulty (1–10)</Label>
          <SliderRow>
            <Slider
              type="range"
              min={1}
              max={10}
              step={1}
              value={difficulty}
              onChange={(e) => setDifficulty(Number(e.target.value))}
            />
            <SliderValue>{difficulty}</SliderValue>
          </SliderRow>
        </FieldGroup>

        <FieldGroup>
          <Label htmlFor="github_url">GitHub Raw URL</Label>
          <Input
            id="github_url"
            type="url"
            placeholder="https://raw.githubusercontent.com/…/map.txt"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
          />
          <HelpText>
            Must be a raw.githubusercontent.com .txt link
          </HelpText>
        </FieldGroup>

        <OrDivider>OR</OrDivider>

        <FieldGroup>
          <Label>Upload .txt File</Label>
          <DropZone
            $active={dragActive}
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
          >
            <DropText>
              {file ? "" : "Click or drag a .txt file here"}
            </DropText>
            {file && <FileName>{file.name}</FileName>}
          </DropZone>
          <input
            ref={fileRef}
            type="file"
            accept=".txt"
            onChange={handleFileChange}
            style={{ display: "none" }}
          />
          <HelpText>Max 1 MB</HelpText>
        </FieldGroup>

        <SubmitButton type="submit" disabled={submitting}>
          {submitting ? "Submitting…" : "Submit Map"}
        </SubmitButton>
      </form>
    </FormCard>
  );
}
