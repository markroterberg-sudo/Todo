import * as React from "react"
import { useParams } from "wouter"
import {
  useGetMatch, useGetMatchChat, useSendMatchMessage, useUploadMatchCheck,
  useUploadMatchResult, useCallMatchAdmin, useDisputeMatch,
  getGetMatchQueryKey, getGetMatchChatQueryKey
} from "@workspace/api-client-react"
import { useQueryClient } from "@tanstack/react-query"
import {
  Loader2, AlertTriangle, MessageSquare, ImageIcon, ChevronLeft,
  Shield, Send, CheckCircle2, Swords, Camera, Trophy, Clock
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

function MatchTimer({ createdAt }: { createdAt: string }) {
  const [elapsed, setElapsed] = React.useState("")
  React.useEffect(() => {
    const start = new Date(createdAt).getTime()
    const update = () => {
      const diff = Math.floor((Date.now() - start) / 1000)
      if (diff < 0) return
      const h = Math.floor(diff / 3600), m = Math.floor((diff % 3600) / 60), s = diff % 60
      setElapsed(h > 0 ? `${h}:${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}` : `${m}:${s.toString().padStart(2,'0')}`)
    }
    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [createdAt])
  return <span className="font-mono tabular-nums">{elapsed}</span>
}

function DisputeBlock({ matchId }: { matchId: number }) {
  const [open, setOpen] = React.useState(false)
  const [text, setText] = React.useState("")
  const dispute = useDisputeMatch()
  const { toast } = useToast()

  const handleDispute = () => {
    dispute.mutate({ id: matchId, data: { text } }, {
      onSuccess: (res: any) => { toast({ title: `Спор отправлен${res.id ? ` (#${res.id})` : ''}` }); setOpen(false) },
      onError: (err: any) => toast({ title: "Ошибка", description: err.error, variant: "destructive" })
    })
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 mt-4 px-4 py-2.5 rounded-xl text-sm font-bold uppercase text-red-400 transition-all"
        style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
        <AlertTriangle className="w-4 h-4" /> Оспорить результат
      </button>
    )
  }

  return (
    <div className="mt-4 rounded-2xl p-4 space-y-3"
      style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)' }}>
      <h3 className="text-xs font-bold uppercase text-red-400 flex items-center gap-1.5">
        <AlertTriangle className="w-3.5 h-3.5" /> Причина спора
      </h3>
      <Input value={text} onChange={e => setText(e.target.value)} placeholder="Опишите проблему..."
        className="h-10 rounded-xl text-sm font-medium"
        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'white' }} />
      <div className="flex gap-2 justify-end">
        <button onClick={() => setOpen(false)} className="h-9 px-4 rounded-xl text-xs font-bold text-white/50">Отмена</button>
        <button onClick={handleDispute} disabled={dispute.isPending}
          className="h-9 px-4 rounded-xl text-xs font-bold uppercase text-white"
          style={{ background: 'rgba(239,68,68,0.7)' }}>
          {dispute.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Отправить"}
        </button>
      </div>
    </div>
  )
}

const GLASS: React.CSSProperties = { background: 'rgba(16,21,36,0.7)', border: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(20px)' }

export default function Match() {
  const { id } = useParams()
  const matchId = Number(id)
  const { toast } = useToast()
  const queryClient = useQueryClient()

  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const chatBottomRef = React.useRef<HTMLDivElement>(null)

  const { data: match, isLoading } = useGetMatch(matchId, { query: { queryKey: getGetMatchQueryKey(matchId), refetchInterval: 5000 } })
  const { data: chatData } = useGetMatchChat(matchId, { query: { queryKey: getGetMatchChatQueryKey(matchId), refetchInterval: 4000 } })

  const sendMsg = useSendMatchMessage()
  const uploadCheck = useUploadMatchCheck()
  const uploadResult = useUploadMatchResult()
  const callAdmin = useCallMatchAdmin()

  const [msg, setMsg] = React.useState("")
  const [uploadKind, setUploadKind] = React.useState<'ss' | 'ms' | 'chat' | 'result' | null>(null)

  React.useEffect(() => { chatBottomRef.current?.scrollIntoView({ behavior: "smooth" }) }, [chatData?.messages])

  if (isLoading || !match) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" style={{ color: '#F5A623' }} />
      </div>
    )
  }

  const chatMessages = chatData?.messages || []
  const { entryA, entryB } = match

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !uploadKind) return
    const reader = new FileReader()
    reader.onload = (event) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement("canvas")
        const ctx = canvas.getContext("2d")!
        const max = 1280; let { width, height } = img
        if (width > height) { if (width > max) { height *= max / width; width = max } }
        else { if (height > max) { width *= max / height; height = max } }
        canvas.width = width; canvas.height = height; ctx.drawImage(img, 0, 0, width, height)
        const dataUrl = canvas.toDataURL("image/jpeg", 0.8)
        if (uploadKind === 'chat') {
          sendMsg.mutate({ id: matchId, data: { image: dataUrl } }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetMatchChatQueryKey(matchId) }) })
        } else if (uploadKind === 'result') {
          uploadResult.mutate({ id: matchId, data: { image: dataUrl } }, {
            onSuccess: (res: any) => { queryClient.invalidateQueries({ queryKey: getGetMatchQueryKey(matchId) }); toast({ title: res.auto ? "Матч закрыт автоматически" : "Отправлено на проверку" }) },
            onError: (err: any) => toast({ title: "Ошибка", description: err.error, variant: "destructive" })
          })
        } else {
          uploadCheck.mutate({ id: matchId, data: { kind: uploadKind, image: dataUrl } }, {
            onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetMatchQueryKey(matchId) }); toast({ title: "Скриншот загружен" }) },
            onError: (err: any) => toast({ title: "Ошибка", description: err.error, variant: "destructive" })
          })
        }
      }
      img.src = event.target?.result as string
    }
    reader.readAsDataURL(file)
  }

  const triggerUpload = (kind: 'ss' | 'ms' | 'chat' | 'result') => { setUploadKind(kind); fileInputRef.current?.click() }

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault()
    if (!msg.trim()) return
    sendMsg.mutate({ id: matchId, data: { text: msg } }, {
      onSuccess: () => { setMsg(""); queryClient.invalidateQueries({ queryKey: getGetMatchChatQueryKey(matchId) }) }
    })
  }

  const handleCallAdmin = () => {
    callAdmin.mutate({ id: matchId }, {
      onSuccess: () => toast({ title: "Администратор вызван" }),
      onError: (err: any) => toast({ title: "Ошибка", description: err.error, variant: "destructive" })
    })
  }

  const isUploading = uploadCheck.isPending || uploadResult.isPending
  const amIA = match.myEntry === match.entryA.id
  const allReady = match.anticheat.ready

  const parseTime = (d: string) => { const dt = new Date(d); return `${dt.getHours().toString().padStart(2,'0')}:${dt.getMinutes().toString().padStart(2,'0')}` }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-5 space-y-4 flex flex-col" style={{ minHeight: '100dvh' }}>
      <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileSelect} />

      {/* Header */}
      <div className="flex items-start gap-3">
        <button onClick={() => window.history.back()}
          className="h-10 w-10 flex-shrink-0 flex items-center justify-center rounded-xl mt-0.5"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <ChevronLeft className="h-5 w-5 text-white" />
        </button>
        <div className="flex-1">
          <h1 className="font-display font-bold text-xl text-white leading-tight">{match.tournamentTitle}</h1>
          <div className="flex items-center flex-wrap gap-2 mt-1">
            <span className="text-xs font-bold uppercase" style={{ color: '#F5A623' }}>Матч #{match.id} · Раунд {match.round}</span>
            <span className={cn("text-[10px] font-bold uppercase px-2 py-0.5 rounded-lg",
              match.status === 'done' ? "bg-white/5 text-white/40" : allReady ? "text-green-400" : "text-yellow-400")}
              style={match.status !== 'done' ? { background: allReady ? 'rgba(74,222,128,0.1)' : 'rgba(250,204,21,0.1)' } : {}}>
              {match.status === 'done' ? "Завершён" : allReady ? "Можно играть" : "Ожидание античита"}
            </span>
            {match.status !== 'done' && match.createdAt && (
              <span className="flex items-center gap-1 text-[10px] text-white/40">
                <Clock className="w-3 h-3" /> <MatchTimer createdAt={match.createdAt} />
              </span>
            )}
          </div>
        </div>
      </div>

      {/* VS Card */}
      <div className="rounded-3xl p-5 flex items-center justify-between" style={GLASS}>
        {[entryA, entryB].map((entry, i) => (
          <React.Fragment key={entry.id}>
            {i === 1 && (
              <div className="flex flex-col items-center px-3">
                <span className="font-display font-bold text-2xl" style={{ color: '#F5A623' }}>VS</span>
              </div>
            )}
            <div className="flex flex-col items-center gap-2 flex-1">
              <div className="relative">
                {entry.avatar
                  ? <img src={entry.avatar} alt="" className="h-16 w-16 rounded-2xl object-cover" />
                  : <div className="h-16 w-16 rounded-2xl flex items-center justify-center font-bold text-xl text-white"
                      style={{ background: 'rgba(245,166,35,0.1)' }}>{(entry.nickname || "?")[0]}</div>
                }
                <div className={cn("absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[#080C18]",
                  (i === 0 ? match.anticheat.sideAReady : match.anticheat.sideBReady) ? "bg-green-400" : "bg-red-400")} />
              </div>
              <span className="font-bold text-sm text-white uppercase truncate max-w-[90px]">{entry.nickname}</span>
            </div>
          </React.Fragment>
        ))}
      </div>

      {/* Anticheat */}
      {match.status !== 'done' && (
        <div className="rounded-3xl p-4 space-y-4" style={{ ...GLASS, border: allReady ? '1px solid rgba(74,222,128,0.2)' : '1px solid rgba(245,166,35,0.2)' }}>
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4" style={{ color: allReady ? '#4ade80' : '#F5A623' }} />
            <h2 className="font-display font-bold uppercase text-white text-sm">Античит Проверка</h2>
          </div>

          {allReady ? (
            <div className="flex flex-col items-center gap-2 py-3 text-center rounded-2xl"
              style={{ background: 'rgba(74,222,128,0.06)', border: '1px solid rgba(74,222,128,0.15)' }}>
              <CheckCircle2 className="h-8 w-8 text-green-400" />
              <p className="font-bold text-green-400 uppercase">Матч можно начинать</p>
              <p className="text-xs text-green-400/60">Оба игрока прошли проверку</p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-white/40">Загрузите 2 скриншота для подтверждения:</p>
              {[
                { key: 'ss' as const, label: 'SS — скриншот игры', done: match.anticheat.mySsSent },
                { key: 'ms' as const, label: 'MS — список процессов', done: match.anticheat.myMsSent },
              ].map(({ key, label, done }) => (
                <button key={key} onClick={() => triggerUpload(key)} disabled={isUploading}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all active:scale-[0.98] disabled:opacity-50"
                  style={done
                    ? { background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.2)' }
                    : { background: 'linear-gradient(135deg, #F5A623, #E38A0E)' }}>
                  {isUploading
                    ? <Loader2 className="h-4 w-4 animate-spin text-[#080C18]" />
                    : done
                      ? <><CheckCircle2 className="h-4 w-4 text-green-400" /><span className="text-sm font-bold text-green-400 uppercase">{label} · Загружен</span></>
                      : <><Camera className="h-4 w-4 text-[#080C18]" /><span className="text-sm font-bold text-[#080C18] uppercase">{label}</span></>
                  }
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Submit result */}
      {match.status !== 'done' && allReady && (
        <button onClick={() => triggerUpload('result')} disabled={isUploading}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-full font-bold uppercase transition-all active:scale-[0.98] disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #4ade80, #16a34a)', boxShadow: '0 12px 40px -8px rgba(74,222,128,0.4)', color: '#080C18' }}>
          {isUploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <><Camera className="h-5 w-5" /> Отправить итоговый счёт</>}
        </button>
      )}

      {/* Result */}
      {match.status === 'done' && (
        <div className="rounded-3xl p-6 flex flex-col items-center text-center" style={{ ...GLASS, border: '1px solid rgba(245,166,35,0.2)' }}>
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-3"
            style={{ background: 'linear-gradient(135deg, rgba(245,166,35,0.2), rgba(245,166,35,0.05))', border: '1px solid rgba(245,166,35,0.2)' }}>
            <Trophy className="h-8 w-8" style={{ color: '#F5A623' }} />
          </div>
          <h2 className="font-display font-bold text-xl uppercase text-white">Матч завершён</h2>
          <p className="text-sm text-white/40 mt-1">
            Победитель: <span className="font-bold text-white">
              {match.winnerEntry === entryA.id ? entryA.nickname : match.winnerEntry === entryB.id ? entryB.nickname : 'Определяется'}
            </span>
          </p>
          <DisputeBlock matchId={matchId} />
        </div>
      )}

      {/* Chat */}
      <div className="flex flex-col rounded-3xl overflow-hidden" style={{ ...GLASS, minHeight: 380 }}>
        <div className="flex items-center justify-between px-4 py-3"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(0,0,0,0.2)' }}>
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <MessageSquare className="h-4 w-4" style={{ color: '#F5A623' }} /> Чат комнаты
          </div>
          <button onClick={handleCallAdmin} disabled={callAdmin.isPending}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold uppercase text-red-400 transition-all"
            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
            <AlertTriangle className="h-3 w-3" /> Позвать админа
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {chatMessages.map(m => {
            const isMine = m.mine, isAdmin = m.admin
            return (
              <div key={m.id} className={cn("flex flex-col max-w-[80%]", isMine ? "ml-auto items-end" : "mr-auto items-start")}>
                <span className={cn("text-[10px] font-bold uppercase mb-1", isAdmin ? "text-red-400" : "text-white/40")}>
                  {isAdmin ? "Администратор" : m.nickname}
                </span>
                <div className="rounded-2xl px-3 py-2 text-sm"
                  style={isAdmin
                    ? { background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.2)', color: 'white' }
                    : isMine
                      ? { background: 'linear-gradient(135deg, #F5A623, #E38A0E)', color: '#080C18' }
                      : { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.85)' }
                  }>
                  {m.text && <p className="break-words">{m.text}</p>}
                  {m.image && <img src={m.image} alt="" className="mt-2 rounded-xl max-w-full h-auto max-h-48 object-cover" />}
                </div>
              </div>
            )
          })}
          <div ref={chatBottomRef} />
        </div>

        {match.status !== 'done' && (
          <div className="px-3 py-2.5" style={{ borderTop: '1px solid rgba(255,255,255,0.05)', background: 'rgba(0,0,0,0.2)' }}>
            <form onSubmit={handleSendChat} className="flex items-center gap-1.5">
              <button type="button" onClick={() => triggerUpload('chat')} disabled={sendMsg.isPending}
                className="h-9 w-9 flex-shrink-0 rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.05)' }}>
                <ImageIcon className="h-4 w-4 text-white/40" />
              </button>
              <Input value={msg} onChange={e => setMsg(e.target.value)} placeholder="Сообщение..."
                className="h-9 rounded-xl px-3 text-sm font-medium text-white placeholder:text-white/25"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }} />
              <button type="submit" disabled={!msg.trim() || sendMsg.isPending}
                className="h-9 w-9 flex-shrink-0 rounded-xl flex items-center justify-center disabled:opacity-40"
                style={{ background: 'linear-gradient(135deg, #F5A623, #E38A0E)' }}>
                {sendMsg.isPending ? <Loader2 className="h-4 w-4 animate-spin text-[#080C18]" /> : <Send className="h-4 w-4 text-[#080C18] ml-0.5" />}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
