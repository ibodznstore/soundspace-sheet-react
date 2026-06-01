"use client";

import styled from "styled-components";

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(
    auto-fill,
    minmax(${({ $compact }) => ($compact ? "220px" : "280px")}, 1fr)
  );
  gap: ${({ $compact }) => ($compact ? "0.65rem" : "1rem")};
  width: 100%;
`;

const EmptyWrap = styled.div`
  text-align: center;
  padding: 4rem 1.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
`;

const EmptyIcon = styled.span`
  font-size: 2.5rem;
  opacity: 0.4;
`;

const EmptyTitle = styled.p`
  font-size: 1rem;
  font-weight: 500;
  color: ${({ theme }) => theme.text};
`;

const EmptyHint = styled.p`
  font-size: 0.85rem;
  color: ${({ theme }) => theme.textSecondary};
`;

export default function MapGrid({ children, compact = false, emptyMessage, emptyHint }) {
  if (!children || (Array.isArray(children) && children.length === 0)) {
    return (
      <EmptyWrap>
        <EmptyIcon>🎵</EmptyIcon>
        <EmptyTitle>{emptyMessage || "No maps found"}</EmptyTitle>
        <EmptyHint>{emptyHint || "Try adjusting your filters or search terms."}</EmptyHint>
      </EmptyWrap>
    );
  }

  return <Grid $compact={compact}>{children}</Grid>;
}
