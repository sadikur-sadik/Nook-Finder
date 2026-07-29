import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "About NookFinder",
  description: "Learn about our philosophy, our core pillars, and the sustainable third-space movement."
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
