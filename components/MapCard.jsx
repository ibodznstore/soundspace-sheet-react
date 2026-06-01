"use client";

import { useState, useRef, useEffect } from "react";
import styled from "styled-components";

const Card = styled.div`
  position: relative;
  background: ${({ theme }) => theme.bgCard};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: ${({ $compact }) => ($compact ? "10px" : "14px")};
  padding: ${({ $compact }) => ($compact ? "0.85rem" : "1.25rem")};
  display: flex;
  flex-direction: column;
  gap: ${({ $compact }) => ($compact ? "0.45rem" : "0.75rem")};
  transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);

  &:hover {
    border-color: ${({ theme }) => theme.accent};
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1),
      0 2px 4px -2px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
  }
`;

const MenuWrapper = styled.div`
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
`;

const MenuButton = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.textSecondary};
  font-size: 1.2rem;
  cursor: pointer;
  padding: 0.15rem 0.35rem;
  border-radius: 6px;
  line-height: 1;
  transition: background 0.15s ease, color 0.15s ease;

  &:hover {
    background: ${({ theme }) => theme.name === "dark" ? "#27272a" : "#f4f4f5"};
    color: ${({ theme }) => theme.text};
  }
`;

const Dropdown = styled.div`
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 0.25rem;
  min-width: 140px;
  background: ${({ theme }) => theme.bgCard};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 10px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
  z-index: 20;
  overflow: hidden;
`;

const DropdownItem = styled.button`
  display: block;
  width: 100%;
  padding: 0.5rem 0.75rem;
  border: none;
  background: none;
  color: ${({ theme }) => theme.text};
  font-size: 0.8rem;
  text-align: left;
  cursor: pointer;
  transition: background 0.12s ease;

  &:hover {
    background: ${({ theme }) => theme.name === "dark" ? "#27272a" : "#f4f4f5"};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const Header = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding-right: 1.5rem;
`;

const Title = styled.h3`
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.5;
  color: ${({ theme }) => theme.text};
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Artist = styled.p`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.textSecondary};
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const MetaRow = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

const Chip = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.15rem 0.55rem;
  border-radius: 9999px;
  background: ${({ $variant, theme }) => {
    if ($variant === "difficulty") return theme.accent + "1a";
    if ($variant === "copies") return theme.success + "1a";
    return theme.border;
  }};
  color: ${({ $variant, theme }) => {
    if ($variant === "difficulty") return theme.accent;
    if ($variant === "copies") return theme.success;
    return theme.textSecondary;
  }};
`;

const Creator = styled.span`
  font-size: 0.75rem;
  color: ${({ theme }) => theme.textSecondary};
  margin-left: auto;
`;

const RatingRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Stars = styled.div`
  display: flex;
  align-items: center;
  gap: 0.1rem;
  font-size: 0.8rem;
`;

const Star = styled.span`
  color: ${({ $filled, theme }) =>
    $filled ? theme.starFill : theme.starEmpty};
`;

const RatingText = styled.span`
  font-size: 0.75rem;
  color: ${({ theme }) => theme.textSecondary};
  margin-left: 0.35rem;
`;

const Divider = styled.hr`
  border: none;
  border-top: 1px solid ${({ theme }) => theme.border};
  margin: 0;
`;

const Actions = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-top: auto;
`;

const ActionButton = styled.button`
  flex: 1;
  min-width: 0;
  padding: 0.5rem 0.5rem;
  border-radius: 10px;
  border: none;
  background: ${({ theme }) => theme.name === "dark" ? "#27272a" : "#f4f4f5"};
  color: ${({ theme }) => theme.textSecondary};
  font-size: 0.8rem;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s ease, color 0.15s ease;

  &:hover {
    background: ${({ theme }) => theme.accent};
    color: #fff;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    &:hover {
      background: ${({ theme }) => theme.name === "dark" ? "#27272a" : "#f4f4f5"};
      color: ${({ theme }) => theme.textSecondary};
    }
  }
`;

function renderStars(avg) {
  const rounded = Math.round(avg);
  return Array.from({ length: 5 }, (_, i) => (
    <Star key={i} $filled={i < rounded}>
      ★
    </Star>
  ));
}

const DIFFICULTY_LABELS = {
  1: "Easy", 2: "Easy", 3: "Medium", 4: "Medium",
  5: "Hard", 6: "Hard", 7: "Expert", 8: "Expert",
  9: "Insane", 10: "Insane",
};

function formatDifficulty(value, display) {
  if (display === "label") {
    return DIFFICULTY_LABELS[value] || String(value);
  }
  return String(value);
}

export default function MapCard({
  map,
  compact = false,
  difficultyDisplay = "number",
  onCopyLink,
  onCopyRaw,
  onRate,
  onRefresh,
  copyLoading,
  rawLoading,
  refreshLoading,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handleClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [menuOpen]);

  return (
    <Card $compact={compact}>
      <MenuWrapper ref={menuRef}>
        <MenuButton onClick={() => setMenuOpen((o) => !o)} aria-label="More actions">⋯</MenuButton>
        {menuOpen && (
          <Dropdown>
            <DropdownItem
              onClick={() => { onCopyRaw?.(map); setMenuOpen(false); }}
              disabled={rawLoading}
            >
              {rawLoading ? "Copying…" : "Copy Raw"}
            </DropdownItem>
            {map.github_raw_url && (
              <DropdownItem
                onClick={() => { onRefresh?.(map); setMenuOpen(false); }}
                disabled={refreshLoading}
              >
                {refreshLoading ? "Refreshing…" : "Refresh Cache"}
              </DropdownItem>
            )}
          </Dropdown>
        )}
      </MenuWrapper>

      <Header>
        <Title>{map.title}</Title>
        {!compact && <Artist>{map.artist}</Artist>}
      </Header>

      <MetaRow>
        <Chip $variant="difficulty">♦ {formatDifficulty(map.suggested_difficulty, difficultyDisplay)}</Chip>
        <Chip $variant="copies">📋 {map.copy_count}</Chip>
        <Creator>by {map.creator}</Creator>
      </MetaRow>

      {!compact && map.rating_count > 0 && (
        <RatingRow>
          <Stars>
            {renderStars(map.avg_star_rating)}
            <RatingText>
              {map.avg_star_rating.toFixed(1)}
            </RatingText>
          </Stars>
          <RatingText>{map.rating_count} vote{map.rating_count !== 1 ? "s" : ""}</RatingText>
        </RatingRow>
      )}

      <Divider />

      <Actions>
        <ActionButton onClick={() => onCopyLink?.(map)} disabled={copyLoading}>
          {copyLoading ? "…" : "Copy Link"}
        </ActionButton>
        <ActionButton onClick={() => onRate?.(map)}>Rate</ActionButton>
      </Actions>
    </Card>
  );
}
