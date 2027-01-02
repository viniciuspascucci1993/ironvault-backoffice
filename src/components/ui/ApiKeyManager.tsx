"use client";

import { useState } from "react";
import { Copy, RefreshCw, Trash2 } from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";

interface ApiKeyManagerProps {
  initialKey: string; // já vem mascarada: iv_live_••••a1b2
}

export default function ApiKeyManager({ initialKey }: ApiKeyManagerProps) {
  const [maskedKey, setMaskedKey] = useState(initialKey);
  const [newKey, setNewKey] = useState(""); // chave inteira, só até sair da página
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (maskedKey && !window.confirm("A chave atual vai parar de funcionar. Gerar outra?")) return;
    setLoading(true);

    try {
      const res = await axios.post("/api/keys/generate");
      const key: string = res.data.apiKey;
      setNewKey(key);
      setMaskedKey(`iv_live_••••${key.slice(-4)}`);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      toast.error(e.response?.data?.message || "Erro ao gerar API Key");
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async () => {
    if (!window.confirm("Seu site vai parar de criar pagamentos com esta chave. Revogar?")) return;
    setLoading(true);

    try {
      await axios.delete("/api/keys/revoke");
      setNewKey("");
      setMaskedKey("");
      toast.success("API Key revogada");
    } catch {
      toast.error("Erro ao revogar API Key");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(newKey);
      toast.success("API Key copiada!");
    } catch {
      toast.error("Não foi possível copiar. Selecione a chave e copie manualmente.");
    }
  };

  return (
    <div className="space-y-4">
      {newKey ? (
        <div className="border border-amber-500/40 bg-amber-500/10 rounded-lg p-4 space-y-3">
          <p className="text-amber-300 text-sm">
            Copie e guarde agora. Por segurança, esta chave não será mostrada de novo.
          </p>
          <div className="flex items-center gap-3">
            <code className="flex-1 bg-slate-900 rounded-lg px-4 py-2.5 text-sm text-white break-all">
              {newKey}
            </code>
            <button
              onClick={handleCopy}
              className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              <Copy size={16} />
              Copiar
            </button>
          </div>
        </div>
      ) : maskedKey ? (
        <div className="bg-slate-700 rounded-lg px-4 py-2.5 font-mono text-sm text-slate-300">
          {maskedKey}
        </div>
      ) : (
        <p className="text-slate-400 text-sm">Nenhuma API Key ativa.</p>
      )}

      <div className="flex gap-3">
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
        >
          <RefreshCw size={16} />
          {maskedKey ? "Gerar nova chave" : "Gerar API Key"}
        </button>

        {maskedKey && (
          <button
            onClick={handleRevoke}
            disabled={loading}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
          >
            <Trash2 size={16} />
            Revogar
          </button>
        )}
      </div>
    </div>
  );
}