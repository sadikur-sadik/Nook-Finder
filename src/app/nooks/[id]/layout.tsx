import { Metadata } from 'next';
import { ObjectId } from 'mongodb';
import clientPromise from '@/lib/db';

interface Props {
  params: Promise<{ id: string }>;
  children: React.ReactNode;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const resolved = await params;
  const id = resolved.id;
  
  // Validate ID before querying MongoDB
  const hex24Regex = /^[0-9a-fA-F]{24}$/;
  if (!hex24Regex.test(id)) {
    return { title: "Nook Not Found" };
  }

  try {
    const client = await clientPromise;
    const db = client.db();
    const query: any = {
      $or: [
        { _id: id },               // Match raw string (for seed data)
        { _id: new ObjectId(id) }  // Match BSON ObjectId (for form-created data)
      ]
    };
    const nook = await db.collection("nooks").findOne(query);
    if (!nook) {
      return { title: "Nook Not Found" };
    }
    return {
      title: `${nook.name} | Work Nook`,
      description: nook.vibe || `Check out ${nook.name} on NookFinder.`
    };
  } catch (error) {
    return { title: "Workspace Details" };
  }
}

export default function NookDetailsLayout({ children }: Props) {
  return <>{children}</>;
}
