import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Explore Work Nooks",
  description: "Search and filter through quiet cafés, study halls, and libraries."
};

export default function NooksLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
