import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Map a New Study/Work Nook",
  description: "Share a productive quiet spot with our remote worker community."
};

export default function AddNookLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
