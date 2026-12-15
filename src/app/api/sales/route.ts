import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { parseAndCleanSalesCsv } from "@/lib/cleaning";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const csvPath = path.join(process.cwd(), "data", "sales_data.csv");
    const csvText = await fs.readFile(csvPath, "utf8");
    const { records, report } = parseAndCleanSalesCsv(csvText);

    return NextResponse.json(
      {
        records,
        report,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load sales dataset";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
