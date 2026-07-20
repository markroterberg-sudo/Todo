import * as React from "react"
import { useParams, Link } from "wouter"
import { useGetPlayerProfile } from "@workspace/api-client-react"
import { Loader2, ArrowLeft, Star, Swords, Activity, Trophy } from "lucide-react"
import { cn, formatDate } from "@/lib/utils"
import { RankBadge } from "@/lib/rank"

function StatCell({ label, value, gold }: { label: string; value: string; gold?: boolean }) {
  return (
    <div className="flex flex-col items-center py-3 rounded-2xl" style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.04)' }}>
      <span className={cn("text-xl font-bold leading-none", gold ? "text-[#F5A623]" : "text-white")}
        style={gold ? { textShadow: '0 0 16px rgba(245,166,35,0.4)' } : {}}>
        {value}
      </span>
      <span className="text-[9px] font-semibold uppercase tracking-wider text-white/35 mt-1">{label}</span>
    </div>
  )
}

export default function PlayerProfile() {
  const { id } = useParams()
  const { data: p, isLoading, error } = useGetPlayerProfile(Number(id))

  if (isLoading) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" style={{ color: '#F5A623' }} />
      </div>
    )
  }

  if (error || !p) {
    return (
      <div className="flex min-h-[80vh] flex-col items-center justify-center text-center px-6 gap-4">
        <p className="text-white/50 font-semibold">Игрок не найден</p>
        <button onClick={() => window.history.back()}
          className="px-5 py-2.5 rounded-xl text-sm font-bold text-white"
          style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
          Назад
        </button>
      </div>
    )
  }

  const participations = (p.wins || 0) + (p.losses || 0)

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 space-y-6">
      {/* Back */}
      <button onClick={() => window.history.back()}
        className="flex items-center gap-1.5 text-sm text-white/40 hover:text-white transition-colors -ml-1">
        <ArrowLeft className="w-4 h-4" /> Назад
      </button>

      {/* Hero */}
      <div className="relative rounded-3xl p-6 flex flex-col items-center gap-4 overflow-hidden"
        style={{ background: 'rgba(16,21,36,0.6)', border: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(20px)' }}>
        <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(245,166,35,0.12) 0%, transparent 70%)' }} />

        <div className="relative z-10">
          <div className="p-[2px] rounded-2xl" style={{ background: 'linear-gradient(135deg, #F5A623 0%, rgba(245,166,35,0.2) 100%)' }}>
            <div className="w-24 h-24 rounded-[14px] overflow-hidden flex items-center justify-center" style={{ background: '#080C18' }}>
              {p.avatar
                ? <img src={p.avatar} alt="" className="h-full w-full object-cover" />
                : <span className="text-4xl font-bold text-white">{(p.nickname || "?").charAt(0).toUpperCase()}</span>
              }
            </div>
          </div>
          {p.verified && (
            <div className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-full flex items-center justify-center ring-2 ring-[#080C18]"
              style={{ background: 'linear-gradient(135deg, #F5A623, #E38A0E)' }}>
              <svg className="h-3.5 w-3.5 text-[#080C18]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          )}
        </div>

        <div className="relative z-10 text-center">
          <h1 className="font-display text-2xl font-bold text-white uppercase">{p.nickname}</h1>
          <div className="flex items-center justify-center gap-2 mt-1.5 flex-wrap">
            <div className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold"
              style={{ background: 'rgba(245,166,35,0.1)', color: '#F5A623', border: '1px solid rgba(245,166,35,0.2)' }}>
              <Star className="w-3 h-3" /> {p.rating || 1000}
            </div>
            <RankBadge rating={p.rating || 1000} />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div>
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-0.5 h-4 rounded-full" style={{ background: '#F5A623', boxShadow: '0 0 8px rgba(245,166,35,0.8)' }} />
          <h2 className="text-xs font-bold text-white/55 tracking-[0.18em] uppercase flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5" /> Статистика
          </h2>
        </div>
        <div className="rounded-3xl p-4" style={{ background: 'rgba(16,21,36,0.6)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="grid grid-cols-3 gap-2 mb-2">
            <StatCell label="Рейтинг" value={String(p.rating || 1000)} gold />
            <StatCell label="Винрейт" value={`${p.winrate || 0}%`} />
            <StatCell label="K/D" value={p.kd != null ? p.kd.toFixed(2) : "0.00"} />
          </div>
          <div className="grid grid-cols-5 gap-1.5 pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            {[
              { label: "Победы", value: String(p.wins || 0), color: '#4ade80' },
              { label: "Пораж.", value: String(p.losses || 0), color: '#f87171' },
              { label: "Матчи", value: String(participations) },
              { label: "Убийств", value: String(p.kills || 0) },
              { label: "Смертей", value: String(p.deaths || 0) },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex flex-col items-center py-2 rounded-xl" style={{ background: 'rgba(0,0,0,0.2)' }}>
                <span className="text-sm font-bold text-white" style={color ? { color } : {}}>{value}</span>
                <span className="text-[8px] font-semibold uppercase tracking-wide text-white/30 mt-0.5">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Match History */}
      {p.matches && p.matches.length > 0 && (
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-0.5 h-4 rounded-full" style={{ background: '#F5A623', boxShadow: '0 0 8px rgba(245,166,35,0.8)' }} />
            <h2 className="text-xs font-bold text-white/55 tracking-[0.18em] uppercase flex items-center gap-1.5">
              <Swords className="w-3.5 h-3.5" /> Последние матчи
            </h2>
          </div>
          <div className="space-y-2">
            {p.matches.slice(0, 10).map((m: any) => (
              <Link key={m.matchId} href={`/match/${m.matchId}`}>
                <div className="flex items-center justify-between px-4 py-3 rounded-2xl transition-all active:scale-[0.98] cursor-pointer"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div className="flex items-center gap-3">
                    <div className={cn("w-2 h-8 rounded-full flex-shrink-0", m.won ? "bg-green-400" : "bg-red-400")} />
                    <div>
                      <span className="text-sm font-semibold text-white">Матч #{m.matchId}</span>
                      <p className="text-[10px] text-white/35 mt-0.5">{formatDate(m.createdAt)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={cn("text-xs font-bold uppercase", m.won ? "text-green-400" : "text-red-400")}>
                      {m.won ? "Победа" : "Пораж."}
                    </span>
                    <p className="text-[10px] text-white/40 mt-0.5">K/D/A: {m.kills}/{m.deaths}/{m.assists}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
