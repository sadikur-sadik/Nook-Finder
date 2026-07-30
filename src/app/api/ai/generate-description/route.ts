import { NextRequest, NextResponse } from "next/server";
import { BACKEND_API_URL } from "@/lib/config";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Forward authorization header if present
    const authHeader = req.headers.get('authorization');
    if (authHeader) {
      headers['authorization'] = authHeader;
    }

    // Forward cookie header if present
    const cookieHeader = req.headers.get('cookie');
    if (cookieHeader) {
      headers['cookie'] = cookieHeader;
    }

    const backendUrl = BACKEND_API_URL;
    const res = await fetch(`${backendUrl}/api/ai/generate-description`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errorText = await res.text();
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch {
        errorData = { error: errorText };
      }
      return NextResponse.json({ error: errorData.error || "Failed to generate AI description on backend" }, { status: res.status });
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (err: any) {
    console.error("Proxy error for generate-description:", err);
    return NextResponse.json({ error: "Failed to proxy generate-description request" }, { status: 500 });
  }
}
