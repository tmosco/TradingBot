

import { getDBService } from "@/lib/services/db";
import { NextResponse } from "next/server";

/**
 * POST /api/currency
 * Body: { symbols?: string[] }
 * Updates the specified exchange currency rates
 */
export async function POST(req: Request) {
  try {
    const dbService = await getDBService();

    const body = await req.json().catch(() => ({}));
    const { currencies } = body;

    if (currencies && !Array.isArray(currencies)) {
      return NextResponse.json(
        { success: false, message: "'currencies' must be an array of strings." },
        { status: 400 }
      );
    }

    const result = await dbService.updateExchangeCurrencyRate(currencies);

    return NextResponse.json(
      {
        success: true,
        message: `Exchange currency rates updated successfully${
          currencies?.length ? ` for: ${currencies.join(", ")}` : ""
        }.`,
        data: result || null,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error in POST /api/currency:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error.message ||
          "Failed to update exchange currency rates. Please try again.",
      },
      { status: 500 }
    );
  }
}
