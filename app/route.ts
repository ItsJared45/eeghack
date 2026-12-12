import { getDatabase } from "@netlify/database";
import { NextResponse } from "next/server";

const db = getDatabase();

// 1. Fetch existing rows from your table
export async function GET() {
  const rows = await db.sql`SELECT * FROM your_table`;
  return NextResponse.json(rows);
}

// 2. Add a new row to your table
export async function POST(request: Request) {
  const { name, message } = await request.json();

  const created = await db.sql`
    INSERT INTO your_table (name, message)
    VALUES (${name}, ${message})
    RETURNING *
  `;

  return NextResponse.json(created[0]);
}
