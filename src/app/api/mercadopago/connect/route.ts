import { NextResponse } from "next/server";
import { getServerApi } from "@/lib/serverApi";

export async function POST() {
  try {
    const api = await getServerApi();
    const response = await api.post("/api/merchants/mercadopago/connect", {});
    return NextResponse.json(response.data);
  } catch (err: unknown) {
    const error = err as { response?: { data?: unknown; status?: number } };
    return NextResponse.json(
      error.response?.data || { message: "Não foi possível iniciar a conexão agora" },
      { status: error.response?.status || 500 },
    );
  }
}