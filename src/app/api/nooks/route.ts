import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import clientPromise from "@/lib/db";
import { NextResponse } from "next/server";

export interface FeeConfiguration {
  type: "none" | "hourly" | "daily" | "weekly" | "monthly";
  amount?: number;
  currency?: string;
}

export interface NookDocument {
  name: string;
  type: string;
  address: string;
  noiseLevel: string;
  outletDensity: string;
  wifiSpeed: number;
  openingTime: string;
  closingTime: string;
  foodAvailable: boolean;
  vibe: string;
  description: string;
  imageUrl: string;
  timezone: string;
  fees: FeeConfiguration;
  userId: string;
  userName: string;
  userEmail: string;
  createdAt: Date;
}

const ALLOWED_TYPES = ["Café", "Library", "Coworking", "Hotel Lobby", "Public Space"];
const ALLOWED_NOISE_LEVELS = ["Quiet", "Moderate", "Vibrant"];
const ALLOWED_OUTLET_DENSITIES = ["Abundant", "Moderate", "Sparse"];
const ALLOWED_FEE_TYPES = ["none", "hourly", "daily", "weekly", "monthly"];
const ALLOWED_CURRENCIES = ["USD", "EUR", "GBP", "INR", "AED", "CAD", "AUD"];

export async function POST(req: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers()
    });

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { user } = session;

    // Connect to database
    const client = await clientPromise;
    const db = client.db("nookfinder");

    const body = await req.json();
    const {
      name,
      type,
      address,
      noiseLevel,
      outletDensity,
      wifiSpeed,
      openingTime,
      closingTime,
      foodAvailable,
      vibe,
      description,
      imageUrl,
      timezone,
      fees
    } = body;

    // Validate core fields
    if (!name || typeof name !== 'string' || name.trim() === '') {
      return NextResponse.json({ error: "Invalid name" }, { status: 400 });
    }
    if (!type || typeof type !== 'string' || !ALLOWED_TYPES.includes(type)) {
      return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    }
    if (!address || typeof address !== 'string' || address.trim() === '') {
      return NextResponse.json({ error: "Invalid address" }, { status: 400 });
    }
    if (!noiseLevel || typeof noiseLevel !== 'string' || !ALLOWED_NOISE_LEVELS.includes(noiseLevel)) {
      return NextResponse.json({ error: "Invalid noise level" }, { status: 400 });
    }
    if (!outletDensity || typeof outletDensity !== 'string' || !ALLOWED_OUTLET_DENSITIES.includes(outletDensity)) {
      return NextResponse.json({ error: "Invalid outlet density" }, { status: 400 });
    }
    if (typeof wifiSpeed !== 'number' || wifiSpeed < 0) {
      return NextResponse.json({ error: "Invalid wifi speed" }, { status: 400 });
    }
    if (!openingTime || !/^\d{2}:\d{2}$/.test(openingTime)) {
      return NextResponse.json({ error: "Invalid opening time format (HH:MM)" }, { status: 400 });
    }
    if (!closingTime || !/^\d{2}:\d{2}$/.test(closingTime)) {
      return NextResponse.json({ error: "Invalid closing time format (HH:MM)" }, { status: 400 });
    }
    if (typeof foodAvailable !== 'boolean') {
      return NextResponse.json({ error: "Invalid food available status" }, { status: 400 });
    }
    if (!vibe || typeof vibe !== 'string' || vibe.trim() === '') {
      return NextResponse.json({ error: "Invalid vibe description" }, { status: 400 });
    }
    if (!description || typeof description !== 'string' || description.trim() === '') {
      return NextResponse.json({ error: "Invalid description" }, { status: 400 });
    }
    if (!imageUrl || typeof imageUrl !== 'string' || imageUrl.trim() === '') {
      return NextResponse.json({ error: "Invalid image URL" }, { status: 400 });
    }
    if (!timezone || typeof timezone !== 'string' || timezone.trim() === '') {
      return NextResponse.json({ error: "Timezone is required" }, { status: 400 });
    }

    // Validate fees object
    let sanitizedFees: FeeConfiguration = { type: "none" };
    if (fees) {
      if (typeof fees !== 'object') {
        return NextResponse.json({ error: "Invalid fees configuration structure" }, { status: 400 });
      }
      if (!fees.type || !ALLOWED_FEE_TYPES.includes(fees.type)) {
        return NextResponse.json({ error: "Invalid pricing model type" }, { status: 400 });
      }
      if (fees.type !== "none") {
        if (typeof fees.amount !== 'number' || fees.amount < 0) {
          return NextResponse.json({ error: "Fees amount must be a positive number" }, { status: 400 });
        }
        if (!fees.currency || typeof fees.currency !== 'string' || !ALLOWED_CURRENCIES.includes(fees.currency)) {
          return NextResponse.json({ error: "Invalid or unsupported currency selected" }, { status: 400 });
        }
        sanitizedFees = {
          type: fees.type,
          amount: fees.amount,
          currency: fees.currency
        };
      }
    }

    const nookDocument: NookDocument = {
      name: name.trim(),
      type,
      address: address.trim(),
      noiseLevel,
      outletDensity,
      wifiSpeed,
      openingTime,
      closingTime,
      foodAvailable,
      vibe: vibe.trim(),
      description: description.trim(),
      imageUrl: imageUrl.trim(),
      timezone: timezone.trim(),
      fees: sanitizedFees,
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      createdAt: new Date()
    };

    const result = await db.collection("nooks").insertOne(nookDocument);

    return NextResponse.json({
      success: true,
      data: {
        _id: result.insertedId,
        ...nookDocument
      }
    }, { status: 201 });

  } catch (error) {
    console.error("API Error adding nook:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const noiseLevel = searchParams.get("noiseLevel") || "all";
    const outletDensity = searchParams.get("outletDensity") || "all";
    const sortBy = searchParams.get("sortBy") || "none";
    const sortOrder = searchParams.get("sortOrder") || "desc";

    const client = await clientPromise;
    const db = client.db("nookfinder");

    const query: any = {};
    const andConditions: any[] = [];

    if (search.trim()) {
      andConditions.push({
        $or: [
          { name: { $regex: search.trim(), $options: "i" } },
          { address: { $regex: search.trim(), $options: "i" } },
          { vibe: { $regex: search.trim(), $options: "i" } }
        ]
      });
    }

    if (noiseLevel && noiseLevel !== "all") {
      andConditions.push({ noiseLevel });
    }

    if (outletDensity && outletDensity !== "all") {
      andConditions.push({ outletDensity });
    }

    if (andConditions.length > 0) {
      query.$and = andConditions;
    }

    const sort: any = {};
    if (sortBy && sortBy !== "none") {
      const order = sortOrder === "desc" ? -1 : 1;
      sort[sortBy] = order;
    } else {
      // Default to newest first
      sort.createdAt = -1;
    }

    const nooks = await db.collection("nooks").find(query).sort(sort).toArray();

    // Map `_id` to string for client consumption and serialization
    const serializedNooks = nooks.map(nook => ({
      ...nook,
      _id: nook._id.toString()
    }));

    return NextResponse.json({
      success: true,
      data: serializedNooks
    }, { status: 200 });

  } catch (error) {
    console.error("API Error fetching nooks:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers()
    });

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized: No active user session found" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Invalid input: id parameter is required" }, { status: 400 });
    }

    const { ObjectId } = require("mongodb");
    let nookQuery: any = { _id: id };
    try {
      if (ObjectId.isValid(id)) {
        nookQuery = {
          $or: [
            { _id: id },
            { _id: new ObjectId(id) }
          ]
        };
      }
    } catch (_) {}

    const client = await clientPromise;
    const db = client.db("nookfinder");

    const nooksCollection = db.collection("nooks");
    const nook = await nooksCollection.findOne(nookQuery);

    if (!nook) {
      return NextResponse.json({ error: "Nook not found" }, { status: 404 });
    }

    // Ownership check
    if (nook.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden: You are not the owner of this workspace" }, { status: 403 });
    }

    const result = await nooksCollection.deleteOne(nookQuery);
    if (result.deletedCount === 1) {
      return NextResponse.json({
        success: true,
        message: "Nook deleted successfully"
      }, { status: 200 });
    } else {
      return NextResponse.json({ error: "Failed to delete nook from database" }, { status: 500 });
    }

  } catch (error) {
    console.error("API Error deleting nook:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers()
    });

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized: No active user session found" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Invalid input: id parameter is required" }, { status: 400 });
    }

    const body = await req.json();
    const {
      name, type, address, noiseLevel, outletDensity, wifiSpeed,
      openingTime, closingTime, foodAvailable, vibe, description, imageUrl,
      timezone, fees
    } = body;

    // Validate inputs
    if (!name || !type || !address || !noiseLevel || !outletDensity || !wifiSpeed || !openingTime || !closingTime || !description || !imageUrl) {
      return NextResponse.json({ error: "Missing required workspace parameters" }, { status: 400 });
    }

    const { ObjectId } = require("mongodb");
    let nookQuery: any = { _id: id };
    try {
      if (ObjectId.isValid(id)) {
        nookQuery = {
          $or: [
            { _id: id },
            { _id: new ObjectId(id) }
          ]
        };
      }
    } catch (_) {}

    const client = await clientPromise;
    const db = client.db("nookfinder");

    const nooksCollection = db.collection("nooks");
    const nook = await nooksCollection.findOne(nookQuery);

    if (!nook) {
      return NextResponse.json({ error: "Nook not found" }, { status: 404 });
    }

    // Ownership check
    if (nook.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden: You are not the owner of this workspace" }, { status: 403 });
    }

    const updateDoc = {
      $set: {
        name,
        type,
        address,
        noiseLevel,
        outletDensity,
        wifiSpeed: Number(wifiSpeed),
        openingTime,
        closingTime,
        foodAvailable: Boolean(foodAvailable),
        vibe: vibe || "",
        description,
        imageUrl,
        timezone: timezone || "UTC",
        fees: fees || { type: "none" },
        updatedAt: new Date().toISOString()
      }
    };

    const result = await nooksCollection.updateOne(nookQuery, updateDoc);
    if (result.matchedCount === 1) {
      return NextResponse.json({
        success: true,
        message: "Nook workspace updated successfully"
      }, { status: 200 });
    } else {
      return NextResponse.json({ error: "Failed to update nook in database" }, { status: 500 });
    }

  } catch (error) {
    console.error("API Error updating nook:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
