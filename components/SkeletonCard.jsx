"use client";

import styled, { keyframes } from "styled-components";

const pulse = keyframes`
  0%, 100% { opacity: 0.4; }
  50% { opacity: 0.8; }
`;

const Card = styled.div`
  background: ${({ theme }) => theme.bgCard};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: ${({ $compact }) => ($compact ? "10px" : "14px")};
  padding: ${({ $compact }) => ($compact ? "0.85rem" : "1.25rem")};
  display: flex;
  flex-direction: column;
  gap: ${({ $compact }) => ($compact ? "0.45rem" : "0.75rem")};
`;

const Bone = styled.div`
  background: ${({ theme }) =>
    theme.name === "dark" ? "#27272a" : "#e4e4e7"};
  border-radius: ${({ $round }) => ($round ? "9999px" : "6px")};
  width: ${({ $w }) => $w || "100%"};
  height: ${({ $h }) => $h || "1rem"};
  animation: ${pulse} 1.5s ease-in-out infinite;
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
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

export default function SkeletonCard({ compact = false }) {
  return (
    <Card $compact={compact}>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem", paddingRight: "1.5rem" }}>
        <Bone $h="1.1rem" $w="70%" />
        {!compact && <Bone $h="0.85rem" $w="45%" />}
      </div>
      <Row>
        <Bone $h="1.3rem" $w="4rem" $round />
        <Bone $h="1.3rem" $w="3.5rem" $round />
        <Bone $h="0.75rem" $w="5rem" style={{ marginLeft: "auto" }} />
      </Row>
      {!compact && <Bone $h="0.85rem" $w="60%" />}
      <Divider />
      <Actions>
        <Bone $h="2rem" style={{ flex: 1, borderRadius: "10px" }} />
        <Bone $h="2rem" style={{ flex: 1, borderRadius: "10px" }} />
      </Actions>
    </Card>
  );
}

export function SkeletonGrid({ count = 8, compact = false }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <SkeletonCard key={i} compact={compact} />
      ))}
    </>
  );
}
