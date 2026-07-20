import * as React from "react"
import { Link } from "wouter"
import { useGetPlayersLeaderboard, useGetTeamsLeaderboard } from "@workspace/api-client-react"
import { Trophy, Star, Shield, Users } from "lucide-react"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import { RankBadge } from "@/lib/rank"

export default function Top() {
  const [tab, setTab] = React.useState<'players' | 'teams'>('players')
  const { data: playersData, isLoading: isLoadingP } = useGetPlayersLeaderboard()
  const { data: teamsData, isLoading: isLoadingT } = useGetTeamsLeaderboard()

  const players = playersData?.players || []
  const teams = teamsData?.teams || []

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col items-center py-4">
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
          style={{ background: 'linear-gradient(135deg, rgba(245,166,35,0.2), rgba(245,166,35,0.05))', border: '1px solid rgba(245,166,35,0.2)' }}>
          <Trophy className="h-7 w-7" style={{ color: '#F5A623' }} />
        </div>
        <h1 className="font-display text-2xl font-bold text-white uppercase">Зал Славы</h1>
        <p className="text-white/40 text-sm mt-1">Лучшие из лучших на Арене</p>
      </div>

      {/* Tabs */}
      <div className="flex p-1 rounded-2xl gap-1"
        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
        {(['players', 'teams'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "flex-1 py-2.5 text-sm font-bold uppercase rounded-xl transition-all",
              tab === t
                ? "text-[#080C18]"
                : "text-white/40 hover:text-white/70"
            )}
            style={tab === t ? {
              background: 'linear-gradient(135deg, #F5A623, #E38A0E)',
              boxShadow: '0 4px 12px rgba(245,166,35,0.3)',
            } : {}}
          >
            {t === 'players' ? 'Игроки' : 'Команды'}
          </button>
        ))}
      </div>

      {/* List */}
      {tab === 'players' && (
        <div className="space-y-2">
          {isLoadingP
            ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[72px] rounded-2xl w-full" />)
            : players.map((p: any) => <PlayerRow key={p.id} player={p} />)
          }
        </div>
      )}
      {tab === 'teams' && (
        <div className="space-y-2">
          {isLoadingT
            ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[72px] rounded-2xl w-full" />)
            : teams.map((t: any) => <TeamRow key={t.id} team={t} />)
          }
        </div>
      )}
    </div>
  )
}

const podiumColors = [
  { text: '#FFD700', bg: 'rgba(255,215,0,0.08)', border: 'rgba(255,215,0,0.2)' },
  { text: '#C0C0C0', bg: 'rgba(192,192,192,0.08)', border: 'rgba(192,192,192,0.15)' },
  { text: '#CD7F32', bg: 'rgba(205,127,50,0.08)', border: 'rgba(205,127,50,0.2)' },
]

function PlayerRow({ player: p }: { player: any }) {
  const isTop3 = p.place <= 3
  const colors = isTop3 ? podiumColors[p.place - 1] : null

  return (
    <Link href={`/player/${p.id}`}>
      <div
        className="flex items-center gap-3 p-3.5 rounded-2xl transition-all active:scale-[0.98] cursor-pointer"
        style={{
          background: colors ? colors.bg : 'rgba(255,255,255,0.03)',
          border: `1px solid ${colors ? colors.border : 'rgba(255,255,255,0.05)'}`,
        }}
      >
        <div className="w-8 text-center font-display font-bold text-lg flex-shrink-0"
          style={{ color: colors ? colors.text : 'rgba(255,255,255,0.25)' }}>
          {p.place <= 3 ? ['🥇','🥈','🥉'][p.place - 1] : `#${p.place}`}
        </div>

        <div className="relative flex-shrink-0">
          {p.avatar ? (
            <img src={p.avatar} alt="" className="h-11 w-11 rounded-xl object-cover" />
          ) : (
            <div className="h-11 w-11 rounded-xl flex items-center justify-center font-bold text-white"
              style={{ background: 'rgba(245,166,35,0.15)' }}>
              {(p.nickname || '?')[0]}
            </div>
          )}
          {p.verified && (
            <div className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full ring-2"
              style={{ background: '#F5A623', ringColor: '#080C18' }}>
              <svg className="h-2.5 w-2.5 text-[#080C18]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          )}
        </div>

        <div className="flex flex-col flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-white truncate text-sm">{p.nickname}</span>
            <RankBadge rating={p.rating || 1000} />
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-white/35 font-medium mt-0.5">
            <span>К/Д {p.kd != null ? p.kd.toFixed(2) : "0.00"}</span>
            <span>·</span>
            <span>ВР {p.winrate || 0}%</span>
            <span>·</span>
            <span>{p.wins || 0} поб.</span>
          </div>
        </div>

        <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold flex-shrink-0"
          style={{ background: 'rgba(245,166,35,0.1)', color: '#F5A623', border: '1px solid rgba(245,166,35,0.15)' }}>
          <Star className="w-3 h-3" /> {p.rating || 1000}
        </div>
      </div>
    </Link>
  )
}

function TeamRow({ team: t }: { team: any }) {
  const isTop3 = t.place <= 3
  const colors = isTop3 ? podiumColors[t.place - 1] : null

  return (
    <div
      className="flex items-center gap-3 p-3.5 rounded-2xl"
      style={{
        background: colors ? colors.bg : 'rgba(255,255,255,0.03)',
        border: `1px solid ${colors ? colors.border : 'rgba(255,255,255,0.05)'}`,
      }}
    >
      <div className="w-8 text-center font-display font-bold text-lg flex-shrink-0"
        style={{ color: colors ? colors.text : 'rgba(255,255,255,0.25)' }}>
        {t.place <= 3 ? ['🥇','🥈','🥉'][t.place - 1] : `#${t.place}`}
      </div>

      <div className="flex h-11 w-11 rounded-xl flex-shrink-0 items-center justify-center"
        style={{ background: 'rgba(245,166,35,0.1)', border: '1px solid rgba(245,166,35,0.15)' }}>
        <Shield className="h-5 w-5" style={{ color: '#F5A623' }} />
      </div>

      <div className="flex flex-col flex-1 min-w-0">
        <span className="font-bold text-white truncate text-sm">{t.name}</span>
        <div className="flex items-center gap-1.5 text-[10px] text-white/35 font-medium mt-0.5">
          <span className="flex items-center gap-0.5"><Users className="w-3 h-3" /> {t.tournaments || 0} турн.</span>
          <span>·</span>
          <span>ВР {t.winrate || 0}%</span>
          <span>·</span>
          <span>{t.wins || 0} поб.</span>
        </div>
      </div>

      <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold flex-shrink-0"
        style={{ background: 'rgba(245,166,35,0.1)', color: '#F5A623', border: '1px solid rgba(245,166,35,0.15)' }}>
        <Star className="w-3 h-3" /> {t.rating || 1000}
      </div>
    </div>
  )
}
