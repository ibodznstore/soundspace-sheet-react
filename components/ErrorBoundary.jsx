"use client";

import { Component } from "react";
import styled from "styled-components";

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1.5rem;
  text-align: center;
  min-height: 40vh;
`;

const Heading = styled.h2`
  font-size: 1.25rem;
  font-weight: 600;
  margin: 0 0 0.5rem;
`;

const Message = styled.p`
  font-size: 0.9rem;
  color: #9ba1a6;
  margin: 0 0 1.5rem;
`;

const RetryBtn = styled.button`
  padding: 0.55rem 1.25rem;
  border-radius: 10px;
  border: none;
  background: #006fee;
  color: #fff;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;

  &:hover {
    background: #005bc4;
  }
`;

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <Wrapper>
          <Heading>Something went wrong</Heading>
          <Message>An unexpected error occurred. Please try again.</Message>
          <RetryBtn onClick={() => this.setState({ hasError: false })}>
            Try Again
          </RetryBtn>
        </Wrapper>
      );
    }
    return this.props.children;
  }
}
