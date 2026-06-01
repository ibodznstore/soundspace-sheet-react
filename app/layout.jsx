import { Inter } from "next/font/google";
import StyledComponentsRegistry from "@/lib/registry";
import ThemeProvider from "@/lib/theme";
import { UserProvider } from "@/lib/useUser";
import { ToastProvider } from "@/components/Toast";
import ErrorBoundary from "@/components/ErrorBoundary";
import GlobalStyles from "@/lib/globalStyles";
import Nav from "@/components/Nav";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "SoundSpace Sheet Library",
  description: "Community-driven map library for Roblox SoundSpace. Browse, copy, rate, and submit .txt map sheets.",
  openGraph: {
    title: "SoundSpace Sheet Library",
    description: "Community-driven map library for Roblox SoundSpace. Browse, copy, rate, and submit .txt map sheets.",
    type: "website",
    siteName: "SoundSpace Sheet Library",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <StyledComponentsRegistry>
          <ThemeProvider>
            <UserProvider>
              <ToastProvider>
                <GlobalStyles />
                <a href="#main-content" style={{
                  position: "absolute", left: "-9999px", top: "auto",
                  width: "1px", height: "1px", overflow: "hidden",
                }}>Skip to content</a>
                <Nav />
                <ErrorBoundary>
                  <main id="main-content">{children}</main>
                </ErrorBoundary>
              </ToastProvider>
            </UserProvider>
          </ThemeProvider>
        </StyledComponentsRegistry>
      </body>
    </html>
  );
}
