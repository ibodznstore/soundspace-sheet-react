"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import styled from "styled-components";
import { useTheme } from "@/lib/theme";
import { useUser } from "@/lib/useUser";

const NavBar = styled.nav`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1.5rem;
  background: ${({ theme }) => theme.bgNav};
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const LogoLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const LogoIcon = styled.div`
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: ${({ theme }) => theme.accent};
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-weight: 700;
  font-size: 0.85rem;
`;

const LogoText = styled.span`
  font-size: 1.1rem;
  font-weight: 700;
  color: ${({ theme }) => theme.text};
`;

const NavLinks = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;

  @media (max-width: 640px) {
    display: ${({ $open }) => ($open ? "flex" : "none")};
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    flex-direction: column;
    align-items: stretch;
    padding: 0.75rem 1.5rem 1rem;
    gap: 0.75rem;
    background: ${({ theme }) => theme.bgNav};
    border-bottom: 1px solid ${({ theme }) => theme.border};
    z-index: 50;
  }
`;

const NavLink = styled(Link)`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.textSecondary};
  &:hover {
    color: ${({ theme }) => theme.text};
  }
`;

const ThemeButton = styled.button`
  background: none;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  padding: 0.4rem 0.6rem;
  color: ${({ theme }) => theme.text};
  cursor: pointer;
  font-size: 0.85rem;
  &:hover {
    background: ${({ theme }) => theme.border};
  }
`;

const UserChip = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const Avatar = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 9999px;
  overflow: hidden;
  background: ${({ theme }) => theme.border};
  flex-shrink: 0;
  position: relative;
`;

const AvatarFallback = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 9999px;
  background: ${({ theme }) => theme.accent};
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 0.8rem;
  font-weight: 600;
`;

const Username = styled.span`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.text};
  font-weight: 500;
`;

const LogoutButton = styled.button`
  background: none;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  padding: 0.4rem 0.75rem;
  color: ${({ theme }) => theme.textSecondary};
  cursor: pointer;
  font-size: 0.85rem;
  &:hover {
    color: ${({ theme }) => theme.danger};
    border-color: ${({ theme }) => theme.danger};
  }
`;

const Hamburger = styled.button`
  display: none;
  background: none;
  border: none;
  color: ${({ theme }) => theme.text};
  font-size: 1.4rem;
  cursor: pointer;
  padding: 0.25rem;
  line-height: 1;

  @media (max-width: 640px) {
    display: block;
  }
`;

const NavRight = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

function getAvatarUrl(user) {
  return (
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture ||
    null
  );
}

function getInitial(name) {
  return name ? name.charAt(0).toUpperCase() : "?";
}

export default function Nav() {
  const { mode, preference, toggleTheme } = useTheme();
  const { user, profile, loading, signOut } = useUser();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleSignOut() {
    await signOut();
    router.refresh();
  }

  const displayName =
    profile?.discord_username || user?.user_metadata?.full_name || "User";
  const avatarUrl = user ? getAvatarUrl(user) : null;

  return (
    <NavBar>
      <LogoLink href="/">
        <LogoIcon>SS</LogoIcon>
        <LogoText>SoundSpace Sheets</LogoText>
      </LogoLink>
      <NavRight>
        <ThemeButton onClick={toggleTheme} aria-label="Toggle theme">
          {mode === "dark" ? "☀️" : "🌙"}
        </ThemeButton>
        <Hamburger onClick={() => setMenuOpen((o) => !o)} aria-label="Toggle menu">
          {menuOpen ? "✕" : "☰"}
        </Hamburger>
      </NavRight>
      <NavLinks $open={menuOpen}>
        <NavLink href="/submit" onClick={() => setMenuOpen(false)}>Submit</NavLink>
        {!loading && (
          <>
            {user ? (
              <>
                <NavLink href="/settings" onClick={() => setMenuOpen(false)}>Settings</NavLink>
                <UserChip>
                  {avatarUrl ? (
                    <Avatar>
                      <Image
                        src={avatarUrl}
                        alt={displayName}
                        width={32}
                        height={32}
                        style={{ objectFit: "cover" }}
                      />
                    </Avatar>
                  ) : (
                    <AvatarFallback>
                      {getInitial(displayName)}
                    </AvatarFallback>
                  )}
                  <Username>{displayName}</Username>
                </UserChip>
                <LogoutButton onClick={handleSignOut}>Log out</LogoutButton>
              </>
            ) : (
              <NavLink href="/login" onClick={() => setMenuOpen(false)}>Login</NavLink>
            )}
          </>
        )}
      </NavLinks>
    </NavBar>
  );
}
