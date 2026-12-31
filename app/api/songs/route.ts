import { listStoredSongs } from "@/db";

export async function GET() {
  try {
    return Response.json({ songs: await listStoredSongs() });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "無法讀取課文。" },
      { status: 500 },
    );
  }
}
