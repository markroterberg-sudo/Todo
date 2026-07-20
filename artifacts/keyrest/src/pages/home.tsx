import { useCallback, useEffect, useState } from "react"
import { Link, useLocation } from "wouter"
import { useQueryClient } from "@tanstack/react-query"
import {
  Swords, Trophy, Ticket, Crosshair, ChevronRight, Gift,
  Loader2, X, Zap, Flame, Target, Crown, Gamepad2,
} from "lucide-react"
import {
  useGetMe,
  useGetMyActiveMatches,
  useClaimDaily,
  getGetMeQueryKey,
} from "@workspace/api-client-react"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import { motion } from "framer-motion"
import { useToast } from "@/hooks/use-toast"

type TgWindow = Window & { Telegram?: { WebApp?: { initData?: string } } }

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const tg = (window as TgWindow).Telegram?.WebApp
  const headers: Record<string, string> = { "Content-Type": "application/json" }
  if (tg?.initData) headers["Authorization"] = `Bearer ${tg.initData}`
  const res = await fetch(path, { ...options, headers: { ...headers, ...options?.headers } })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw Object.assign(new Error(body.error || "Ошибка сервера"), { data: body })
  }
  return res.json() as Promise<T>
}

type QueueStatus = { inQueue: boolean; joinedAt: string | null; totalInQueue: number }

export default function Home() {
  const [, setLocation] = useLocation()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const { data: me, isLoading } = useGetMe()
  const { data: activeMatchesData, refetch: refetchMatches } = useGetMyActiveMatches()
  const claimDaily = useClaimDaily()

  const activeMatches = activeMatchesData?.matches || []
  const participations = me?.participations || 0
  const wins = me?.wins || 0
  const winrate = participations > 0 ? Math.round((wins / participations) * 100) : 0

  const [queueStatus, setQueueStatus] = useState<QueueStatus | null>(null)
  const [isQueueLoading, setIsQueueLoading] = useState(false)
  const [queueSeconds, setQueueSeconds] = useState(0)

  const fetchQueueStatus = useCallback(async () => {
    try {
      const data = await apiFetch<QueueStatus>("/api/queue")
      setQueueStatus(data)
    } catch { /* silently ignore */ }
  }, [])

  useEffect(() => { fetchQueueStatus() }, [fetchQueueStatus])

  useEffect(() => {
    if (!queueStatus?.inQueue) { setQueueSeconds(0); return }
    const id = setInterval(async () => {
      await fetchQueueStatus()
      const prev = activeMatches.length
      const res = await refetchMatches()
      const next = res.data?.matches?.length ?? 0
      if (next > prev) {
        const newMatch = res.data?.matches?.[0]
        if (newMatch) setLocation(`/match/${newMatch.id}`)
      }
    }, 3000)
    return () => clearInterval(id)
  }, [queueStatus?.inQueue, activeMatches.length, fetchQueueStatus, refetchMatches, setLocation])

  useEffect(() => {
    if (!queueStatus?.inQueue) { setQueueSeconds(0); return }
    const start = queueStatus.joinedAt
      ? Math.floor((Date.now() - new Date(queueStatus.joinedAt).getTime()) / 1000)
      : 0
    setQueueSeconds(start)
    const id = setInterval(() => setQueueSeconds((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [queueStatus?.inQueue, queueStatus?.joinedAt])

  const fmtTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`

  const handleJoinQueue = async () => {
    setIsQueueLoading(true)
    try {
      const data = await apiFetch<{ ok: boolean; matched: boolean; matchId: number | null }>(
        "/api/queue/join", { method: "POST" },
      )
      if (data.matched && data.matchId) setLocation(`/match/${data.matchId}`)
      else await fetchQueueStatus()
    } catch (err: unknown) {
      const msg = (err as { data?: { error?: string } })?.data?.error || "Не удалось войти в очередь"
      toast({ title: "Ошибка", description: msg, variant: "destructive" })
    } finally { setIsQueueLoading(false) }
  }

  const handleLeaveQueue = async () => {
    setIsQueueLoading(true)
    try {
      await apiFetch("/api/queue/leave", { method: "POST" })
      setQueueStatus((prev) => (prev ? { ...prev, inQueue: false, joinedAt: null } : null))
    } catch { /* ignore */ } finally { setIsQueueLoading(false) }
  }

  const handleClaimDaily = () => {
    claimDaily.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() })
        toast({ title: "Ежедневная награда получена!", description: `+${me?.dailyReward} ₽` })
      },
      onError: (err: unknown) => {
        const msg = (err as { error?: string })?.error || "Не удалось забрать награду"
        toast({ title: "Ошибка", description: msg, variant: "destructive" })
      },
    })
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 space-y-5">

      {/* Daily Reward */}
      {!isLoading && me && me.dailyAvailable && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between rounded-full px-4 py-2.5"
          style={{
            background: 'rgba(245,166,35,0.08)',
            border: '1px solid rgba(245,166,35,0.2)',
            boxShadow: '0 8px 32px -4px rgba(245,166,35,0.1)',
          }}
        >
          <div className="flex items-center gap-2.5">
            <Gift className="w-4 h-4 flex-shrink-0" style={{ color: '#F5A623' }} />
            <span className="text-sm font-medium text-white/90">
              Ежедневная: <span className="font-bold" style={{ color: '#F5A623' }}>+{me.dailyReward} ₽</span>
              {me.dailyStreak > 1 && (
                <span className="ml-1.5 text-white/50 text-xs">· {me.dailyStreak} <Flame className="inline w-3 h-3" /></span>
              )}
            </span>
          </div>
          <button
            onClick={handleClaimDaily}
            disabled={claimDaily.isPending}
            className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full transition-all active:scale-95"
            style={{ background: 'linear-gradient(135deg, #F5A623, #E38A0E)', color: '#080C18' }}
          >
            Забрать
          </button>
        </motion.div>
      )}

      {/* Hero Player Card */}
      {isLoading || !me ? (
        <Skeleton className="h-52 w-full rounded-3xl" />
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="relative rounded-3xl p-6 overflow-hidden"
          style={{
            background: 'rgba(16,21,36,0.7)',
            border: '1px solid rgba(255,255,255,0.06)',
            backdropFilter: 'blur(24px)',
          }}
        >
          {/* Ambient glow */}
          <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(245,166,35,0.18) 0%, transparent 70%)' }} />

          <div className="relative z-10 flex items-center gap-4 mb-6">
            {/* Avatar */}
            <div className="p-[2px] rounded-2xl flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #F5A623 0%, rgba(245,166,35,0.1) 100%)' }}>
              <div className="w-16 h-16 rounded-[14px] overflow-hidden flex items-center justify-center"
                style={{ background: '#080C18' }}>
                {me.avatar ? (
                  <img src={me.avatar} alt="Avatar" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-2xl font-bold text-white">
                    {me.username?.charAt(0).toUpperCase() || "U"}
                  </span>
                )}
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <h1 className="font-display text-xl font-bold text-white truncate">
                {me.registered ? me.gameNickname : me.username}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                {me.registered && (
                  <span className="text-xs text-white/40 font-mono">ID {me.gameId}</span>
                )}
                <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-md"
                  style={{ background: 'rgba(245,166,35,0.12)', color: '#F5A623', border: '1px solid rgba(245,166,35,0.2)' }}>
                  ★ {me.rating || 1000}
                </span>
              </div>
            </div>

            {me.verified && (
              <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #F5A623, #E38A0E)' }}>
                <svg className="h-3.5 w-3.5" style={{ color: '#080C18' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="relative z-10 grid grid-cols-4 gap-2">
            {[
              { label: "K/D", value: me.kd != null ? me.kd.toFixed(2) : "0.00", icon: Target },
              { label: "Wins", value: String(me.wins || 0), icon: Trophy },
              { label: "Games", value: String(participations), icon: Crosshair },
              { label: "Win Rate", value: `${winrate}%`, icon: Crown, gold: true },
            ].map(({ label, value, icon: Icon, gold }) => (
              <div key={label} className="flex flex-col items-center py-3 rounded-2xl"
                style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.04)' }}>
                <Icon className={cn("w-3 h-3 mb-1.5", gold ? "text-[#F5A623]" : "text-white/40")} />
                <span className={cn("text-lg font-bold leading-none", gold ? "text-[#F5A623]" : "text-white")}
                  style={gold ? { textShadow: '0 0 12px rgba(245,166,35,0.4)' } : {}}>
                  {value}
                </span>
                <span className="text-[9px] font-semibold uppercase tracking-wider text-white/35 mt-1">{label}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Active Matches */}
      {activeMatches.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-0.5 h-4 rounded-full" style={{ background: '#F5A623', boxShadow: '0 0 8px rgba(245,166,35,0.8)' }} />
            <h2 className="text-xs font-bold text-white/60 tracking-[0.18em] uppercase">Мои матчи</h2>
          </div>
          <div className="grid gap-2">
            {activeMatches.map((m) => (
              <Link key={m.id} href={`/match/${m.id}`}>
                <div className="flex items-center justify-between p-4 rounded-2xl transition-all active:scale-[0.98] cursor-pointer"
                  style={{
                    background: 'rgba(245,166,35,0.07)',
                    border: '1px solid rgba(245,166,35,0.2)',
                    boxShadow: '0 4px 20px rgba(245,166,35,0.08)',
                  }}>
                  <div className="flex items-center gap-3">
                    <Gamepad2 className="w-5 h-5 flex-shrink-0" style={{ color: '#F5A623' }} />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider" style={{ color: '#F5A623' }}>Ожидает действия</p>
                      <h3 className="font-semibold text-white text-sm">Матч #{m.id}</h3>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-white/30" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Battle Pass */}
      <div className="pt-1">
      <Link href="/pass">
        <div className="relative flex items-center gap-4 p-4 rounded-2xl overflow-hidden transition-all active:scale-[0.98] cursor-pointer"
          style={{
            background: 'rgba(16,13,11,0.8)',
            border: '1px solid rgba(245,166,35,0.18)',
          }}>
          {/* Diagonal stripe */}
          <div className="absolute inset-0 opacity-10 pointer-events-none"
            style={{ backgroundImage: 'repeating-linear-gradient(-45deg, transparent, transparent 10px, #F5A623 10px, #F5A623 11px)' }} />
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: 'linear-gradient(to right, rgba(16,13,11,0.95), rgba(16,13,11,0.6) 60%, transparent)' }} />

          <div className="relative z-10 flex-shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #F5A623, #B06B08)', boxShadow: '0 8px 20px rgba(245,166,35,0.3)' }}>
            <Ticket className="w-6 h-6" style={{ color: '#080C18' }} />
          </div>
          <div className="relative z-10 flex-1">
            <h3 className="font-display font-bold text-white">Battle Pass</h3>
            <p className="text-xs text-white/50 mt-0.5">Боевые задачи и награды</p>
          </div>
          <ChevronRight className="relative z-10 w-4 h-4 text-white/30" />
        </div>
      </Link>

      {/* FACEIT Queue */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-0.5 h-4 rounded-full" style={{ background: '#F5A623', boxShadow: '0 0 8px rgba(245,166,35,0.8)' }} />
          <h2 className="text-xs font-bold text-white/60 tracking-[0.18em] uppercase">Быстрый матч</h2>
        </div>

        {queueStatus?.inQueue ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative rounded-3xl p-6 overflow-hidden"
            style={{
              background: 'rgba(16,21,36,0.7)',
              border: '1px solid rgba(245,166,35,0.3)',
              backdropFilter: 'blur(24px)',
              boxShadow: '0 0 40px rgba(245,166,35,0.1)',
            }}
          >
            <motion.div
              className="absolute inset-0 pointer-events-none"
              style={{ background: 'linear-gradient(90deg, rgba(245,166,35,0.08), transparent, rgba(245,166,35,0.08))' }}
              animate={{ x: ["0%", "100%", "0%"] }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            />
            <div className="relative z-10 flex flex-col items-center gap-4 py-2">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Loader2 className="h-7 w-7 animate-spin" style={{ color: '#F5A623' }} />
                  <div className="absolute inset-0 rounded-full blur-md" style={{ background: 'rgba(245,166,35,0.2)' }} />
                </div>
                <div>
                  <p className="font-display font-bold text-lg text-white uppercase">Поиск противника…</p>
                  <p className="text-sm font-bold tabular-nums" style={{ color: '#F5A623' }}>{fmtTime(queueSeconds)}</p>
                </div>
              </div>
              {(queueStatus.totalInQueue ?? 0) > 0 && (
                <p className="text-xs text-white/40">В очереди: {queueStatus.totalInQueue} игр.</p>
              )}
              <button
                onClick={handleLeaveQueue}
                disabled={isQueueLoading}
                className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold uppercase transition-all active:scale-95"
                style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: 'rgb(239,68,68)' }}
              >
                <X className="h-4 w-4" /> Отменить поиск
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative rounded-3xl p-5 overflow-hidden"
            style={{
              background: 'rgba(16,21,36,0.6)',
              border: '1px solid rgba(255,255,255,0.06)',
              backdropFilter: 'blur(24px)',
            }}
          >
            <div className="absolute inset-0 pointer-events-none"
              style={{ background: 'radial-gradient(ellipse at 50% 100%, rgba(245,166,35,0.08) 0%, transparent 70%)' }} />

            <div className="relative z-10 flex flex-col gap-4">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-bold uppercase"
                      style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.08)' }}>
                      <Swords className="w-2.5 h-2.5" /> 1v1
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-bold uppercase"
                      style={{ background: 'rgba(245,166,35,0.1)', color: '#F5A623', border: '1px solid rgba(245,166,35,0.2)' }}>
                      <Zap className="w-2.5 h-2.5" /> FACEIT
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-white leading-tight">Случайный соперник</h3>
                </div>
                <div className="flex-shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center"
                  style={{ background: 'rgba(245,166,35,0.1)', border: '1px solid rgba(245,166,35,0.15)' }}>
                  <Crosshair className="w-5 h-5" style={{ color: '#F5A623' }} />
                </div>
              </div>

              <div className="flex items-center justify-between px-1">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-white/40">Очередь</p>
                  <p className="font-bold text-sm mt-0.5" style={{ color: '#F5A623' }}>
                    {queueStatus?.totalInQueue != null ? `${queueStatus.totalInQueue} онлайн` : "—"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-white/40">Формат</p>
                  <p className="font-semibold text-sm text-white mt-0.5">Standoff 2 · 1v1</p>
                </div>
              </div>

              <button
                onClick={handleJoinQueue}
                disabled={isQueueLoading || !me?.registered}
                className="relative w-full overflow-hidden rounded-full py-4 flex items-center justify-center gap-3 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  background: 'linear-gradient(135deg, #F5A623, #E38A0E)',
                  boxShadow: '0 12px 40px -8px rgba(245,166,35,0.5)',
                }}
              >
                <div className="absolute inset-0 pointer-events-none"
                  style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.12), transparent)' }} />
                {isQueueLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin text-[#080C18] relative z-10" />
                ) : (
                  <>
                    <Swords className="h-5 w-5 text-[#080C18] relative z-10" />
                    <span className="text-base font-extrabold text-[#080C18] uppercase tracking-wide relative z-10">
                      {me?.registered ? "Найти матч" : "Укажите ник в профиле"}
                    </span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </section>
    </div>
  )
}
