import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Manage Your Nooks",
  description: "Edit, update, or remove your submitted workspaces."
};

export default function ManageNooksLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
