"use client";

import { useState } from "react";
import { CheckCircle2, Link2, XCircle } from "lucide-react";
import axios from "axios";

interface MercadoPagoCardProps {
  connected: boolean;
  connectedAt: string | null;
  hasMerchant: boolean;
  unavailable: boolean;
  result?: string;
}

const messages: Record<string, { text: string; ok: boolean }> = {
  conectado: { text: "Conta conectada com sucesso!", ok: true },
  recusado: { text: "A conexão não foi autorizada. Você pode tentar de novo quando quiser.", ok: false },
  erro: { text: "Não conseguimos concluir a conexão. Tente novamente.", ok: false },
};

export default function MercadoPagoCard({
  connected,
  connectedAt,
  hasMerchant,
  unavailable,
  result,
}: MercadoPagoCardProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const message = result ? messages[result] : undefined;

  const handleConnect = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await axios.post("/api/mercadopago/connect");
      window.location.href = res.data.authorizationUrl;
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      setError(e.response?.data?.message || "Não foi possível iniciar a conexão agora");
      setLoading(false);
    }
  };

  if (unavailable) {
    return (
      <p className="text-slate-400 text-sm">
        Não foi possível consultar a conexão agora. Atualize a página em alguns instantes.
      </p>
    );
  }

  if (!hasMerchant) {
    return (
      <p className="text-slate-400 text-sm">
        Complete o perfil da sua loja para conectar o Mercado Pago.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {message && (
        <p className={`text-sm ${message.ok ? "text-emerald-400" : "text-amber-400"}`}>
          {message.text}
        </p>
      )}

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {connected ? (
            <CheckCircle2 size={18} className="text-emerald-400" />
          ) : (
            <XCircle size={18} className="text-slate-400" />
          )}
          <div>
            <p className="text-white text-sm font-medium">
              {connected ? "Conta conectada" : "Conta não conectada"}
            </p>
            <p className="text-slate-400 text-xs mt-1">
              {connected
                ? `Desde ${connectedAt ? new Date(connectedAt).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "-"}`
                : "Conecte para começar a receber por Pix"}
            </p>
          </div>
        </div>

        <button
          onClick={handleConnect}
          disabled={loading}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
        >
          <Link2 size={16} />
          {loading ? "Abrindo..." : connected ? "Reconectar" : "Conectar Mercado Pago"}
        </button>
      </div>

      {error && <p className="text-red-400 text-sm">{error}</p>}
    </div>
  );
}