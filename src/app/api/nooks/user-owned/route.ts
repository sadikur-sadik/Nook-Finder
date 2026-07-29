import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import clientPromise from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers()
    });

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized: No active user session found" }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db("nookfinder");

    const userNooks = await db.collection("nooks").find({ userId: session.user.id }).sort({ createdAt: -1 }).toArray();

    // Map _id to string for client consumption and serialization
    const serializedNooks = userNooks.map(nook => ({
      ...nook,
      _id: nook._id.toString()
    }));

    return NextResponse.json({
      success: true,
      data: serializedNooks
    }, { status: 200 });

  } catch (error) {
    console.error("Error fetching user-owned nooks in Next.js API:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
