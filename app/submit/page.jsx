"use client";

import styled from "styled-components";
import SubmissionForm from "@/components/SubmissionForm";

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2rem 1.25rem 3rem;
  min-height: calc(100vh - 60px);
`;

export default function SubmitPage() {
  return (
    <Container>
      <SubmissionForm />
    </Container>
  );
}
