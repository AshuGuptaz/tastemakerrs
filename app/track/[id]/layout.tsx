import type { Metadata } from "next";

// Private/transactional page: keep it out of search results.
export const metadata: Metadata = {
  title: "Track Your Order",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
