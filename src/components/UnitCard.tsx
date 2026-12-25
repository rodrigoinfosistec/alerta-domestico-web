"use client";

import { useState } from "react";
import { API_URL, Unit } from "@/lib/api";

export function UnitCard({ unit, onRefresh }: { unit: Unit; onRefresh: () => void }) {
    const [esc, setEsc] = useState(unit.escalationSeconds);
    const [mac, setMac] = useState("");
    const [loc, setLoc] = useState("");
    const [prios, setPrios] = useState<Record<string, number>>(
        Object.fromEntries(unit.members.map((m) => [m.id, m.priorityOrder]))
    );

    async function salvarTempo() {
        await fetch(`${API_URL}/api/units/${unit.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ escalationSeconds: Number(esc) || 30 }),
        });
        onRefresh();
    }

    async function addDevice(e: React.FormEvent) {
        e.preventDefault();
        const res = await fetch(`${API_URL}/api/units/${unit.id}/devices`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ macAddress: mac, locationName: loc || "Botão Principal" }),
        });
        if (!res.ok) return alert("Erro ao cadastrar MAC (verifique se já existe).");
        setMac("");
        setLoc("");
        onRefresh();
    }

    async function delDevice(id: string) {
        if (!confirm("Remover este botão?")) return;
        await fetch(`${API_URL}/api/devices/${id}`, { method: "DELETE" });
        onRefresh();
    }

    async function testar(macAddress: string) {
        const res = await fetch(`${API_URL}/api/alerts`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ macAddress }),
        });
        const data = await res.json();
        alert(`Chamado enviado! Primeiro acionado: ${data.primeiroAcionado}`);
        onRefresh();
    }

    async function salvarOrdem(memberId: string) {
        await fetch(`${API_URL}/api/members/${memberId}/priority`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ priorityOrder: Number(prios[memberId]) || 1 }),
        });
        onRefresh();
    }

    async function delMember(memberId: string) {
        if (!confirm("Remover este familiar?")) return;
        await fetch(`${API_URL}/api/members/${memberId}`, { method: "DELETE" });
        onRefresh();
    }

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                <div>
                    <h3 className="text-lg font-bold text-slate-900">{unit.name}</h3>
                    <span className="inline-block mt-1 text-xs font-mono bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded">
                        Código App: <strong>{unit.inviteCode || "SEM CÓDIGO"}</strong>
                    </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                    <span className="text-slate-500">Escalonar a cada:</span>
                    <input
                        type="number"
                        min={10}
                        value={esc}
                        onChange={(e) => setEsc(Number(e.target.value))}
                        className="w-20 border rounded px-2 py-1 text-center"
                    />
                    <span className="text-slate-500">seg</span>
                    <button onClick={salvarTempo} className="bg-slate-800 text-white px-3 py-1 rounded text-xs">
                        Salvar
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <h4 className="text-sm font-bold text-slate-700 mb-2">📟 Botões Físicos (ESP32)</h4>
                    <ul className="space-y-2 mb-3">
                        {unit.devices.map((d) => (
                            <li key={d.id} className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded border text-xs">
                                <div>
                                    <strong className="block">{d.locationName}</strong>
                                    <span className="font-mono text-slate-500">{d.macAddress}</span>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => testar(d.macAddress)} className="bg-amber-500 text-white px-2 py-1 rounded">
                                        Testar
                                    </button>
                                    <button onClick={() => delDevice(d.id)} className="text-red-600 hover:underline">
                                        Excluir
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                    <form onSubmit={addDevice} className="flex gap-2">
                        <input
                            required
                            value={mac}
                            onChange={(e) => setMac(e.target.value.toUpperCase())}
                            placeholder="MAC (24:6F:28:...)"
                            className="border rounded px-2 py-1.5 text-xs font-mono flex-1 uppercase"
                        />
                        <input
                            value={loc}
                            onChange={(e) => setLoc(e.target.value)}
                            placeholder="Cômodo"
                            className="border rounded px-2 py-1.5 text-xs w-28"
                        />
                        <button type="submit" className="bg-emerald-600 text-white px-3 py-1.5 rounded text-xs font-medium">
                            + MAC
                        </button>
                    </form>
                </div>

                <div>
                    <h4 className="text-sm font-bold text-slate-700 mb-2">👨‍👩‍👧 Fila de Atendimento</h4>
                    <ul className="space-y-2">
                        {unit.members.map((m) => (
                            <li key={m.id} className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded border text-xs">
                                <div className="flex items-center gap-2">
                                    <span className="bg-slate-800 text-white font-bold w-6 h-6 rounded-full flex items-center justify-center">
                                        #{m.priorityOrder}
                                    </span>
                                    <span className="font-semibold text-sm">{m.name}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <input
                                        type="number"
                                        min={1}
                                        value={prios[m.id] ?? m.priorityOrder}
                                        onChange={(e) => setPrios({ ...prios, [m.id]: Number(e.target.value) })}
                                        className="w-12 border rounded px-1 py-0.5 text-center"
                                    />
                                    <button onClick={() => salvarOrdem(m.id)} className="bg-slate-200 px-2 py-0.5 rounded">
                                        Ordem
                                    </button>
                                    <button onClick={() => delMember(m.id)} className="text-red-600 hover:underline ml-1">
                                        Remover
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}
