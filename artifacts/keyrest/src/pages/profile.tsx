import { useState, useRef } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { Link } from "wouter"
import {
  Copy, Check, Users, Gift, Loader2, Edit2, Upload,
  Crown, Image as ImageIcon, Star, Swords, Crosshair,
  Skull, Activity, ThumbsUp, LifeBuoy, ShieldCheck, ExternalLink
} from "lucide-react"
import {
  useGetMe,
  useRedeemPromo,
  useRedeemReferral,
  useGetMyTeam,
  useArenaChangeNickname,
  useArenaBuyVerify,
  useCreateTeam,
  useJoinTeam,
  useLeaveTeam,
  useArenaSetAvatar,
  useGetArenaPass,
  useBuyArenaPass,
  useGetMyMatches,
  getGetMeQueryKey,
  getGetMyTeamQueryKey,
  getGetArenaPassQueryKey
} from "@workspace/api-client-react"
import { formatGold, cn, formatDate } from "@/lib/utils"
import { RankBadge } from "@/lib/rank"
import { useToast } from "@/hooks/use-toast"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { SupportSection } from "@/components/SupportSection"

async function compressImage(file: File, maxSize: number = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement("canvas")
        let { width, height } = img
        if (width > height) { if (width > maxSize) { height *= maxSize / width; width = maxSize } }
        else { if (height > maxSize) { width *= maxSize / height; height = maxSize } }
        canvas.width = width; canvas.height = height
        canvas.getContext("2d")!.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL("image/jpeg", 0.8))
      }
      img.src = e.target?.result as string
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

// ─── Primitive components ───────────────────────────────────────────────────

function SectionLabel({ icon, label }: { icon?: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2.5 mb-3">
      <div className="w-0.5 h-4 rounded-full flex-shrink-0" style={{ background: '#F5A623', boxShadow: '0 0 8px rgba(245,166,35,0.8)' }} />
      <h2 className="text-xs font-bold text-white/55 tracking-[0.18em] uppercase flex items-center gap-1.5">
        {icon}{label}
      </h2>
    </div>
  )
}

function GlassCard({ children, className, style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={cn("rounded-3xl", className)} style={{ background: 'rgba(16,21,36,0.6)', border: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(20px)', ...style }}>
      {children}
    </div>
  )
}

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

function SettingRow({
  icon, title, subtitle, action, expanded, children
}: { icon: React.ReactNode; title: string; subtitle?: string; action: React.ReactNode; expanded?: boolean; children?: React.ReactNode }) {
  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(245,166,35,0.08)', border: '1px solid rgba(245,166,35,0.15)' }}>
            <span style={{ color: '#F5A623' }}>{icon}</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">{title}</p>
            {subtitle && <p className="text-xs text-white/40 mt-0.5">{subtitle}</p>}
          </div>
        </div>
        {action}
      </div>
      {expanded && (
        <div className="px-4 pb-4 pt-1 border-t" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
          {children}
        </div>
      )}
    </div>
  )
}

// ─── Main Component ─────────────────────────────────────────────────────────

export default function Profile() {
  const qc = useQueryClient()
  const { data: me, isLoading } = useGetMe()
  const { data: myTeamData } = useGetMyTeam()
  const { data: passData } = useGetArenaPass()
  const { data: myMatchesData } = useGetMyMatches()
  const { toast } = useToast()

  const redeemPromo = useRedeemPromo()
  const changeNick = useArenaChangeNickname()
  const buyVerify = useArenaBuyVerify()
  const createTeam = useCreateTeam()
  const joinTeam = useJoinTeam()
  const leaveTeam = useLeaveTeam()
  const setAvatar = useArenaSetAvatar()
  const buyPass = useBuyArenaPass()

  const [promoInput, setPromoInput] = useState("")
  const [isEditingNick, setIsEditingNick] = useState(false)
  const [newNick, setNewNick] = useState("")
  const [teamCode, setTeamCode] = useState("")
  const [newTeamName, setNewTeamName] = useState("")
  const [isCompressing, setIsCompressing] = useState(false)
  const [refCopied, setRefCopied] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const submitPromo = () => {
    const code = promoInput.trim()
    if (!code) return
    redeemPromo.mutate({ data: { code } }, {
      onSuccess: (result) => {
        qc.invalidateQueries({ queryKey: getGetMeQueryKey() })
        setPromoInput("")
        toast({ title: "Промокод применён!", description: result.message })
      },
      onError: (err: any) => {
        toast({ title: "Не удалось применить", description: err?.error || "Проверьте код", variant: "destructive" })
      }
    })
  }

  const handleChangeNick = () => {
    if (!newNick) return
    changeNick.mutate({ data: { nickname: newNick } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetMeQueryKey() })
        setIsEditingNick(false)
        setNewNick("")
        toast({ title: "Никнейм изменён!" })
      },
      onError: (err: any) => toast({ title: "Ошибка", description: err.error, variant: "destructive" })
    })
  }

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setIsCompressing(true)
    try {
      const dataUrl = await compressImage(file, 256)
      setAvatar.mutate({ data: { avatar: dataUrl } }, {
        onSuccess: () => { qc.invalidateQueries({ queryKey: getGetMeQueryKey() }); toast({ title: "Аватар обновлён!" }) },
        onError: (err: any) => toast({ title: "Ошибка", description: err.error, variant: "destructive" }),
        onSettled: () => setIsCompressing(false)
      })
    } catch { toast({ title: "Ошибка обработки изображения", variant: "destructive" }); setIsCompressing(false) }
  }

  const handleCreateTeam = () => {
    if (!newTeamName) return
    createTeam.mutate({ data: { name: newTeamName } }, {
      onSuccess: () => { qc.invalidateQueries({ queryKey: getGetMyTeamQueryKey() }); setNewTeamName(""); toast({ title: "Команда создана!" }) },
      onError: (err: any) => toast({ title: "Ошибка", description: err.error, variant: "destructive" })
    })
  }

  const handleJoinTeam = () => {
    if (!teamCode) return
    joinTeam.mutate({ data: { code: teamCode } }, {
      onSuccess: () => { qc.invalidateQueries({ queryKey: getGetMyTeamQueryKey() }); setTeamCode(""); toast({ title: "Вы вступили в команду!" }) },
      onError: (err: any) => toast({ title: "Ошибка", description: err.error, variant: "destructive" })
    })
  }

  const handleLeaveTeam = () => {
    leaveTeam.mutate(undefined, {
      onSuccess: () => { qc.invalidateQueries({ queryKey: getGetMyTeamQueryKey() }); toast({ title: "Вы покинули команду" }) },
      onError: (err: any) => toast({ title: "Ошибка", description: err.error, variant: "destructive" })
    })
  }

  const copyRef = () => {
    if (!me) return
    void navigator.clipboard?.writeText(`https://t.me/tobdobot?start=${me.referralCode}`)
    setRefCopied(true)
    setTimeout(() => setRefCopied(false), 2000)
  }

  if (isLoading || !me) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-6 space-y-5">
        <Skeleton className="h-52 w-full rounded-3xl" />
        <Skeleton className="h-36 w-full rounded-3xl" />
        <Skeleton className="h-28 w-full rounded-3xl" />
      </div>
    )
  }

  const team = myTeamData?.team
  const participations = (me.wins || 0) + (me.losses || 0)
  const winrate = participations > 0 ? Math.round(((me.wins || 0) / participations) * 100) : 0

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 space-y-8">
      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} disabled={isCompressing || setAvatar.isPending} />

      {/* ── 1. HERO ─────────────────────────────────────────────────────── */}
      <GlassCard className="p-6 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(245,166,35,0.14) 0%, transparent 70%)' }} />

        <div className="relative z-10 flex flex-col items-center gap-4">
          {/* Avatar */}
          <button onClick={() => fileInputRef.current?.click()} className="relative group">
            <div className="p-[2px] rounded-2xl" style={{ background: 'linear-gradient(135deg, #F5A623 0%, rgba(245,166,35,0.2) 100%)' }}>
              <div className={cn("w-24 h-24 rounded-[14px] overflow-hidden flex items-center justify-center relative", (isCompressing || setAvatar.isPending) && "opacity-50")}
                style={{ background: '#080C18' }}>
                {me.avatar ? (
                  <img src={me.avatar} alt="Avatar" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-4xl font-bold text-white">{(me.username || "?").charAt(0).toUpperCase()}</span>
                )}
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-[14px]">
                  <Upload className="w-7 h-7 text-white" />
                </div>
                {(isCompressing || setAvatar.isPending) && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 animate-spin text-white" />
                  </div>
                )}
              </div>
            </div>
            {me.verified && (
              <div className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-full flex items-center justify-center ring-2 z-10"
                style={{ background: 'linear-gradient(135deg, #F5A623, #E38A0E)', ringColor: '#080C18' }}>
                <svg className="h-3.5 w-3.5 text-[#080C18]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
            )}
          </button>

          {/* Identity */}
          <div className="text-center">
            <h1 className="font-display text-2xl font-bold text-white uppercase">
              {me.registered ? me.gameNickname : `@${me.username}`}
            </h1>
            {me.registered && (
              <div className="flex items-center justify-center gap-2 mt-1.5 flex-wrap">
                <span className="text-xs text-white/35 font-mono">ID: {me.gameId}</span>
                <RankBadge rating={me.rating || 1000} />
              </div>
            )}
          </div>

          {/* Rating pill */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-bold"
              style={{ background: 'rgba(245,166,35,0.12)', color: '#F5A623', border: '1px solid rgba(245,166,35,0.22)' }}>
              <Star className="w-3.5 h-3.5" /> {me.rating || 1000} рейтинг
            </div>
            {passData?.premium && (
              <div className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold"
                style={{ background: 'rgba(245,166,35,0.1)', color: '#F5A623', border: '1px solid rgba(245,166,35,0.2)' }}>
                <Crown className="w-3 h-3" /> Premium
              </div>
            )}
          </div>
        </div>
      </GlassCard>

      {/* ── 2. STATS ────────────────────────────────────────────────────── */}
      {me.registered && (
        <section>
          <SectionLabel icon={<Activity className="w-3.5 h-3.5" />} label="Статистика" />
          <GlassCard className="p-4">
            {/* Primary row */}
            <div className="grid grid-cols-3 gap-2 mb-2">
              <StatCell label="Рейтинг" value={String(me.rating || 1000)} gold />
              <StatCell label="Винрейт" value={`${winrate}%`} />
              <StatCell label="K/D" value={me.kd != null ? me.kd.toFixed(2) : "0.00"} />
            </div>
            {/* Secondary row */}
            <div className="grid grid-cols-5 gap-1.5 pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
              {[
                { label: "Победы", value: String(me.wins || 0), color: '#4ade80' },
                { label: "Пораж.", value: String(me.losses || 0), color: '#f87171' },
                { label: "Матчи", value: String(participations) },
                { label: "Убийств", value: String(me.kills || 0) },
                { label: "Смертей", value: String(me.deaths || 0) },
              ].map(({ label, value, color }) => (
                <div key={label} className="flex flex-col items-center py-2 rounded-xl" style={{ background: 'rgba(0,0,0,0.2)' }}>
                  <span className="text-sm font-bold text-white" style={color ? { color } : {}}>{value}</span>
                  <span className="text-[8px] font-semibold uppercase tracking-wide text-white/30 mt-0.5">{label}</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </section>
      )}

      {/* ── 3. MATCH HISTORY ────────────────────────────────────────────── */}
      {me.registered && myMatchesData && myMatchesData.matches.length > 0 && (
        <section>
          <SectionLabel icon={<Swords className="w-3.5 h-3.5" />} label="История матчей" />
          <div className="space-y-2">
            {myMatchesData.matches.slice(0, 5).map(m => (
              <Link key={m.matchId} href={`/match/${m.matchId}`}>
                <div className="flex items-center justify-between px-4 py-3 rounded-2xl transition-all active:scale-[0.98] cursor-pointer"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div className="flex items-center gap-3">
                    <div className={cn("w-2 h-8 rounded-full flex-shrink-0", m.won ? "bg-green-400" : "bg-red-400")} />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-white">Матч #{m.matchId}</span>
                        {m.mvp && <Star className="w-3 h-3 text-[#F5A623]" />}
                      </div>
                      <span className="text-[10px] text-white/35">{formatDate(m.createdAt)}</span>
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
        </section>
      )}

      {/* ── 4. TEAM ─────────────────────────────────────────────────────── */}
      {me.registered && (
        <section>
          <SectionLabel icon={<Users className="w-3.5 h-3.5" />} label="Команда 5v5" />
          {team ? (
            <GlassCard className="p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold uppercase" style={{ color: '#F5A623' }}>{team.name}</h3>
                {team.isCaptain && (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'white' }}>
                    Код: {team.inviteCode}
                  </div>
                )}
              </div>
              <div className="space-y-1.5">
                {team.members.map(m => (
                  <div key={m.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl"
                    style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.04)' }}>
                    <img src={m.avatar} alt="" className="h-8 w-8 rounded-lg object-cover bg-white/10" />
                    <span className="flex-1 text-sm font-semibold text-white uppercase">{m.nickname}</span>
                    {m.verified && (
                      <div className="w-4 h-4 rounded-full flex items-center justify-center" style={{ background: '#F5A623' }}>
                        <svg className="h-2.5 w-2.5 text-[#080C18]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                      </div>
                    )}
                    {m.captain && <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-md" style={{ background: 'rgba(245,166,35,0.1)', color: '#F5A623' }}>Капитан</span>}
                  </div>
                ))}
              </div>
              <button onClick={handleLeaveTeam} disabled={leaveTeam.isPending}
                className="w-full py-3 rounded-xl text-sm font-bold uppercase text-red-400 transition-all active:scale-[0.98]"
                style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
                {leaveTeam.isPending ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : "Выйти из команды"}
              </button>
            </GlassCard>
          ) : (
            <div className="space-y-2">
              <GlassCard className="p-4 space-y-3">
                <p className="text-xs font-semibold uppercase text-white/40">Создать команду</p>
                <div className="flex gap-2">
                  <Input placeholder="Название команды" value={newTeamName} onChange={e => setNewTeamName(e.target.value)}
                    className="rounded-xl bg-white/5 border-white/10 text-white font-semibold uppercase placeholder:text-white/25 focus-visible:ring-[#F5A623]" />
                  <button onClick={handleCreateTeam} disabled={createTeam.isPending || !newTeamName}
                    className="px-4 h-10 rounded-xl text-sm font-bold text-[#080C18] flex-shrink-0 disabled:opacity-50"
                    style={{ background: 'linear-gradient(135deg, #F5A623, #E38A0E)' }}>
                    {createTeam.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Создать"}
                  </button>
                </div>
              </GlassCard>
              <GlassCard className="p-4 space-y-3">
                <p className="text-xs font-semibold uppercase text-white/40">Вступить по коду</p>
                <div className="flex gap-2">
                  <Input placeholder="Код приглашения" value={teamCode} onChange={e => setTeamCode(e.target.value)}
                    className="rounded-xl bg-white/5 border-white/10 text-white font-mono placeholder:text-white/25 focus-visible:ring-[#F5A623]" />
                  <button onClick={handleJoinTeam} disabled={joinTeam.isPending || !teamCode}
                    className="px-4 h-10 rounded-xl text-sm font-bold text-white flex-shrink-0 disabled:opacity-50"
                    style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}>
                    {joinTeam.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Войти"}
                  </button>
                </div>
              </GlassCard>
            </div>
          )}
        </section>
      )}

      {/* ── 5. SETTINGS ─────────────────────────────────────────────────── */}
      {me.registered && (
        <section>
          <SectionLabel label="Настройки" />
          <div className="space-y-2">
            {/* Change nickname */}
            <SettingRow
              icon={<Edit2 className="w-4 h-4" />}
              title="Сменить никнейм"
              subtitle={`Текущий: ${me.gameNickname}`}
              expanded={isEditingNick}
              action={
                <button onClick={() => setIsEditingNick(!isEditingNick)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold uppercase transition-all"
                  style={isEditingNick
                    ? { background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }
                    : { background: 'rgba(245,166,35,0.1)', color: '#F5A623', border: '1px solid rgba(245,166,35,0.2)' }}>
                  {isEditingNick ? "Отмена" : "200 ₽"}
                </button>
              }
            >
              <div className="flex gap-2 pt-1">
                <Input placeholder="Новый никнейм" value={newNick} onChange={e => setNewNick(e.target.value)}
                  className="rounded-xl bg-white/5 border-white/10 text-white font-mono placeholder:text-white/25 focus-visible:ring-[#F5A623]" />
                <button onClick={handleChangeNick} disabled={changeNick.isPending || !newNick}
                  className="px-4 h-10 rounded-xl text-sm font-bold text-[#080C18] flex-shrink-0 disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg, #F5A623, #E38A0E)' }}>
                  {changeNick.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Купить"}
                </button>
              </div>
            </SettingRow>

            {/* Buy verified badge */}
            {!me.verified && (
              <SettingRow
                icon={<ShieldCheck className="w-4 h-4" />}
                title="Верификация"
                subtitle="Значок ✓ в профиле и чате"
                action={
                  <button onClick={() => buyVerify.mutate(undefined, { onSuccess: () => { qc.invalidateQueries({ queryKey: getGetMeQueryKey() }); toast({ title: "Верификация куплена!" }) }, onError: (err: any) => toast({ title: "Ошибка", description: err.error, variant: "destructive" }) })}
                    disabled={buyVerify.isPending}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold uppercase disabled:opacity-50"
                    style={{ background: 'rgba(245,166,35,0.1)', color: '#F5A623', border: '1px solid rgba(245,166,35,0.2)' }}>
                    {buyVerify.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "500 ₽"}
                  </button>
                }
              />
            )}
          </div>
        </section>
      )}

      {/* ── 6. BONUSES ──────────────────────────────────────────────────── */}
      <section>
        <SectionLabel icon={<Gift className="w-3.5 h-3.5" />} label="Бонусы" />
        <GlassCard className="p-4 space-y-5">
          {/* Promo */}
          <div>
            <p className="text-xs font-semibold text-white/40 uppercase mb-2">Промокод</p>
            <div className="flex gap-2">
              <Input placeholder="Напр. ARENA100" value={promoInput} onChange={e => setPromoInput(e.target.value)}
                className="rounded-xl bg-white/5 border-white/10 text-white font-mono uppercase placeholder:text-white/25 focus-visible:ring-[#F5A623]" />
              <button onClick={submitPromo} disabled={!promoInput.trim() || redeemPromo.isPending}
                className="px-4 h-10 rounded-xl text-sm font-bold text-[#080C18] flex-shrink-0 uppercase disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #F5A623, #E38A0E)' }}>
                {redeemPromo.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Применить"}
              </button>
            </div>
          </div>

          {/* Divider */}
          <div style={{ height: 1, background: 'rgba(255,255,255,0.05)' }} />

          {/* Referral */}
          <div>
            <p className="text-xs font-semibold text-white/40 uppercase mb-1">Реферальная программа</p>
            <p className="text-xs text-white/50 mb-3">Приглашай друзей и получай бонусы за каждую их игру</p>
            <div className="flex gap-2 mb-3">
              <div className="flex-1 truncate rounded-xl px-3 py-2.5 text-xs font-mono text-white/60"
                style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.06)' }}>
                {`https://t.me/tobdobot?start=${me.referralCode}`}
              </div>
              <button onClick={copyRef}
                className="h-10 w-10 rounded-xl flex-shrink-0 flex items-center justify-center transition-all"
                style={{ background: 'rgba(245,166,35,0.1)', border: '1px solid rgba(245,166,35,0.2)' }}>
                {refCopied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-[#F5A623]" />}
              </button>
            </div>
            <div className="flex items-center justify-between text-xs mb-3">
              <span className="text-white/40">Приглашено: <span className="font-bold text-white">{me.referralCount}</span></span>
              <span className="text-white/40">Заработано: <span className="font-bold" style={{ color: '#F5A623' }}>{Math.round(me.referralEarned * 100) / 100} ₽</span></span>
            </div>
            <a href={`https://t.me/share/url?url=${encodeURIComponent(`https://t.me/tobdobot?start=${me.referralCode}`)}&text=${encodeURIComponent("Залетай в TOBDO ARENA — турниры по Standoff 2!")}`}
              target="_blank" rel="noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-bold text-[#080C18] uppercase transition-all active:scale-[0.98]"
              style={{ background: 'linear-gradient(135deg, #F5A623, #E38A0E)', boxShadow: '0 8px 24px -6px rgba(245,166,35,0.35)' }}>
              <ExternalLink className="w-4 h-4" /> Поделиться в Telegram
            </a>
          </div>
        </GlassCard>
      </section>

      {/* ── 7. SUPPORT ──────────────────────────────────────────────────── */}
      {me.registered && (
        <section className="pb-4">
          <SectionLabel icon={<LifeBuoy className="w-3.5 h-3.5" />} label="Поддержка" />
          <SupportSection />
        </section>
      )}
    </div>
  )
}
