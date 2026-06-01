"use client";

import { useState } from "react";
import styled from "styled-components";

/* ── Overlay ────────────────────────────────────────────── */
const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
`;

/* ── Modal ──────────────────────────────────────────────── */
const Modal = styled.div`
  background: ${({ theme }) => theme.bgCard};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 16px;
  padding: 1.5rem;
  width: 100%;
  max-width: 400px;
  margin: 1rem;
  box-shadow: 0 4px 6px -4px rgba(0, 0, 0, 0.1),
    0 10px 15px -3px rgba(0, 0, 0, 0.1);
`;

const ModalTitle = styled.h2`
  font-size: 1.125rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
  margin: 0 0 0.25rem;
`;

const ModalSubtitle = styled.p`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.textSecondary};
  margin: 0 0 1.25rem;
`;

/* ── Section labels ─────────────────────────────────────── */
const Label = styled.label`
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: ${({ theme }) => theme.text};
  margin-bottom: 0.5rem;
`;

/* ── Star picker ────────────────────────────────────────── */
const StarRow = styled.div`
  display: flex;
  gap: 0.25rem;
  margin-bottom: 1.25rem;
`;

const StarButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.75rem;
  line-height: 1;
  color: ${({ $active, theme }) =>
    $active ? theme.starFill : theme.starEmpty};
  transition: color 0.1s ease, transform 0.1s ease;
  padding: 0;

  &:hover {
    transform: scale(1.15);
  }
`;

/* ── Difficulty slider ──────────────────────────────────── */
const SliderWrap = styled.div`
  margin-bottom: 1.5rem;
`;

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

/* ── Buttons ────────────────────────────────────────────── */
const ButtonRow = styled.div`
  display: flex;
  gap: 0.5rem;
  justify-content: flex-end;
`;

const Button = styled.button`
  padding: 0.55rem 1.25rem;
  border-radius: 12px;
  border: none;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s ease, opacity 0.15s ease;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const CancelButton = styled(Button)`
  background: ${({ theme }) =>
    theme.name === "dark" ? "#27272a" : "#f4f4f5"};
  color: ${({ theme }) => theme.textSecondary};

  &:hover:not(:disabled) {
    background: ${({ theme }) =>
      theme.name === "dark" ? "#3f3f46" : "#e4e4e7"};
  }
`;

const SubmitButton = styled(Button)`
  background: ${({ theme }) => theme.accent};
  color: #fff;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.accentHover};
  }
`;

/* ── Error ──────────────────────────────────────────────── */
const ErrorText = styled.p`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.danger};
  margin-bottom: 0.75rem;
`;

/* ── Component ──────────────────────────────────────────── */
export default function RatingModal({
  map,
  existingRating,
  onClose,
  onSubmit,
}) {
  const [starRating, setStarRating] = useState(
    existingRating?.star_rating || 0
  );
  const [difficultyRating, setDifficultyRating] = useState(
    existingRating?.difficulty_rating || 5
  );
  const [hoveredStar, setHoveredStar] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit() {
    if (starRating < 1) {
      setError("Please select a star rating.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await onSubmit({
        map_id: map.id,
        star_rating: starRating,
        difficulty_rating: difficultyRating,
      });
    } catch (err) {
      setError(err.message || "Failed to submit rating.");
      setSubmitting(false);
    }
  }

  function handleOverlayClick(e) {
    if (e.target === e.currentTarget) onClose();
  }

  function handleKeyDown(e) {
    if (e.key === "Escape") onClose();
  }

  return (
    <Overlay onClick={handleOverlayClick} onKeyDown={handleKeyDown}>
      <Modal role="dialog" aria-modal="true" aria-labelledby="rating-title">
        <ModalTitle id="rating-title">Rate: {map.title}</ModalTitle>
        <ModalSubtitle>by {map.artist}</ModalSubtitle>

        <Label>Quality (1–5 stars)</Label>
        <StarRow>
          {[1, 2, 3, 4, 5].map((n) => (
            <StarButton
              key={n}
              type="button"
              $active={n <= (hoveredStar || starRating)}
              onClick={() => setStarRating(n)}
              onMouseEnter={() => setHoveredStar(n)}
              onMouseLeave={() => setHoveredStar(0)}
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
            >
              ★
            </StarButton>
          ))}
        </StarRow>

        <Label>Difficulty (1–10)</Label>
        <SliderWrap>
          <SliderRow>
            <Slider
              type="range"
              min={1}
              max={10}
              step={1}
              value={difficultyRating}
              onChange={(e) => setDifficultyRating(Number(e.target.value))}
            />
            <SliderValue>{difficultyRating}</SliderValue>
          </SliderRow>
        </SliderWrap>

        {error && <ErrorText>{error}</ErrorText>}

        <ButtonRow>
          <CancelButton type="button" onClick={onClose} disabled={submitting}>
            Cancel
          </CancelButton>
          <SubmitButton
            type="button"
            onClick={handleSubmit}
            disabled={submitting || starRating < 1}
          >
            {submitting ? "Saving…" : existingRating ? "Update" : "Submit"}
          </SubmitButton>
        </ButtonRow>
      </Modal>
    </Overlay>
  );
}
