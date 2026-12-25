"use client";

import { useEffect, useState } from "react";
import { API_URL, AlertEvent, Unit } from "@/lib/api";
import { UnitCard } from "@/components/UnitCard";

export default function AdminPage() {
  const [units, setUnits] = useState<Unit[]>([]);
  const [alerts, setAlerts] = useState<AlertEvent[]>([]);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [esc, setEsc] = useState(30);

  async function carregarTudo() {
    const [r1, r2] = await Promise.all([
      fetch(`${API_URL}/api/units`),
      fetch(`${API_URL}/api/alerts`),
    ]);
    setUnits(await r1.json());
    setAlerts(await r2.json());
  }

  useEffect(() => {
    carregarTudo();
    const id = setInterval(carregarTudo, 8000);
    return () => clearInterval(id);
  }, []);

  async function criarUnidade(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`${API_URL}/api/units`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, inviteCode: code, escalationSeconds: Number(esc) || 30 }),
    });
    if (!res.ok) return alert("Erro ao criar unidade (código já existe?).");
    setName("");
    setCode("");
    setEsc(30);
    carregarTudo();
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <header className="bg-slate-900 text-white py-4 px-6 shadow">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">🚨 Alerta Doméstico — Painel Admin</h1>
            <p className="text-xs text-slate-400">Unidades, Botões ESP32 e Fila de Prioridade</p>
          </div>
          <button onClick={carregarTudo} className="bg-slate-700 hover:bg-slate-600 text-sm px-4 py-2 rounded-lg">
            ↻ Atualizar
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6 space-y-8">
        <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-base font-bold mb-4">+ Nova Unidade</h2>
          <form onSubmit={criarUnidade} className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nome (ex: Casa do Seu José)"
              className="border rounded-lg px-3 py-2 text-sm"
            />
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Código (ex: JOSE-2026)"
              className="border rounded-lg px-3 py-2 text-sm uppercase"
            />
            <input
              type="number"
              min={10}
              value={esc}
              onChange={(e) => setEsc(Number(e.target.value))}
              className="border rounded-lg px-3 py-2 text-sm"
            />
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg px-4 py-2 text-sm">
              Criar Unidade
            </button>
          </form>
        </section>

        <section className="space-y-4">
          <h2 className="text-base font-bold">Unidades Cadastradas</h2>
          {units.map((u) => (
            <UnitCard key={u.id} unit={u} onRefresh={carregarTudo} />
          ))}
        </section>

        <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-base font-bold mb-4">Últimos Acionamentos</h2>
          <table className="w-full text-left text-sm">
            <thead className="border-b text-slate-500">
              <tr>
                <th className="pb-2">Horário</th>
                <th className="pb-2">Local / MAC</th>
                <th className="pb-2">Status</th>
                <th className="pb-2">Atendido por</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {alerts.slice(0, 10).map((a) => (
                <tr key={a.id}>
                  <td className="py-2 text-xs">{new Date(a.triggeredAt).toLocaleString("pt-BR")}</td>
                  <td className="py-2 text-xs">
                    <strong>{a.deviceLocation}</strong> <span className="font-mono text-slate-400">({a.deviceMac})</span>
                  </td>
                  <td className="py-2 text-xs font-semibold">
                    {a.status === "ACKNOWLEDGED" ? "✅ ATENDIDO" : `🚨 AGUARDANDO (#${a.currentEscalationStep})`}
                  </td>
                  <td className="py-2 text-xs">{a.acknowledgedBy || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
}
