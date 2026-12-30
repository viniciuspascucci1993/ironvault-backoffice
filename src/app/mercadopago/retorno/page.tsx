const allowed = ["conectado", "recusado", "erro"];

/*
 * Ponto de volta do Mercado Pago. O navegador não envia o cookie de login (SameSite=Strict)
 * quando a pessoa chega de outro site, então esta página pública a leva para Configurações.
 */
export default async function MercadoPagoReturnPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const result = status && allowed.includes(status) ? status : "erro";
  const destination = `/settings?mercadopago=${result}`;

  return (
    <main className="min-h-screen bg-slate-900 flex items-center justify-center">
      <meta httpEquiv="refresh" content={`0;url=${destination}`} />
      <p className="text-slate-300 text-sm">
        Voltando para o IronVault...{" "}
        <a href={destination} className="text-indigo-400 underline">
          Clique aqui se não abrir
        </a>
      </p>
    </main>
  );
}