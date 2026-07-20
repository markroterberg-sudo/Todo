import * as React from "react"
import { useGetGlobalChat, useSendGlobalMessage, getGetGlobalChatQueryKey } from "@workspace/api-client-react"
import { useQueryClient } from "@tanstack/react-query"
import { Link } from "wouter"
import { Loader2, MessageSquare, ImageIcon, Send, Pin, Smile, ChevronDown, ChevronUp } from "lucide-react"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { RankBadge } from "@/lib/rank"

const EMOJIS = ["👍","👎","🔥","😂","❤️","😍","🤡","💀","👀","🙏","💪","💯","🤬","😡","😎","😱","🤔","✅","❌","🚀","🎉","✨","🤯","🤮","🏆","👑","💸","💣","🔪"]

export default function Chat() {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const bottomRef = React.useRef<HTMLDivElement>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const { data, isLoading } = useGetGlobalChat({
    query: { queryKey: getGetGlobalChatQueryKey(), refetchInterval: 4000 }
  })

  const sendMsg = useSendGlobalMessage()
  const [text, setText] = React.useState("")
  const [pinnedExpanded, setPinnedExpanded] = React.useState(false)

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [data?.messages])

  if (isLoading && !data) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" style={{ color: '#F5A623' }} />
      </div>
    )
  }

  const pinned = data?.pinned || []
  const messages = data?.messages || []

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    sendMsg.mutate({ data: { text } }, {
      onSuccess: () => {
        setText("")
        queryClient.invalidateQueries({ queryKey: getGetGlobalChatQueryKey() })
      },
      onError: (err: any) => {
        toast({
          title: err.status === 429 ? "Слишком часто" : "Ошибка",
          description: err.status === 429 ? "Подождите немного" : err.error || "Не удалось отправить",
          variant: "destructive"
        })
      }
    })
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (event) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement("canvas")
        const ctx = canvas.getContext("2d")!
        const maxW = 1280, maxH = 1280
        let { width, height } = img
        if (width > height) { if (width > maxW) { height *= maxW / width; width = maxW } }
        else { if (height > maxH) { width *= maxH / height; height = maxH } }
        canvas.width = width; canvas.height = height
        ctx.drawImage(img, 0, 0, width, height)
        sendMsg.mutate({ data: { image: canvas.toDataURL("image/jpeg", 0.8) } }, {
          onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetGlobalChatQueryKey() }),
          onError: (err: any) => toast({ title: "Ошибка", description: err.error, variant: "destructive" })
        })
      }
      img.src = event.target?.result as string
    }
    reader.readAsDataURL(file)
  }

  const parseTime = (d: string) => {
    const dt = new Date(d)
    return `${dt.getHours().toString().padStart(2, '0')}:${dt.getMinutes().toString().padStart(2, '0')}`
  }

  return (
    <div className="fixed inset-0 top-16 z-30 flex flex-col w-full max-w-2xl mx-auto pb-[calc(4.5rem+env(safe-area-inset-bottom))]"
      style={{ background: '#080C18' }}>
      <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileSelect} />

      {/* Subheader */}
      <div className="shrink-0 flex items-center gap-2.5 px-5 py-3 z-20"
        style={{ background: 'rgba(8,12,24,0.9)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <MessageSquare className="h-4 w-4" style={{ color: '#F5A623' }} />
        <span className="font-display font-bold text-base uppercase text-white">Глобальный чат</span>
        {messages.length > 0 && (
          <span className="ml-auto text-[10px] text-white/30 font-semibold">{messages.length} сообщений</span>
        )}
      </div>

      {/* Pinned messages */}
      {pinned.length > 0 && (
        <div className="shrink-0 z-10" style={{ background: 'rgba(245,166,35,0.06)', borderBottom: '1px solid rgba(245,166,35,0.15)' }}>
          <div className="flex items-center px-4 py-2.5 cursor-pointer" onClick={() => setPinnedExpanded(!pinnedExpanded)}>
            <Pin className="h-3 w-3 mr-2 flex-shrink-0" style={{ color: '#F5A623' }} />
            <p className="text-xs font-bold uppercase tracking-wider flex-1 truncate" style={{ color: '#F5A623' }}>
              {pinned[0].text || "Медиа"}
            </p>
            {pinned.length > 1 && (
              pinnedExpanded
                ? <ChevronUp className="h-3.5 w-3.5" style={{ color: '#F5A623' }} />
                : <ChevronDown className="h-3.5 w-3.5" style={{ color: '#F5A623' }} />
            )}
          </div>
          {pinnedExpanded && pinned.length > 1 && (
            <div className="px-4 pb-3 space-y-2" style={{ borderTop: '1px solid rgba(245,166,35,0.1)' }}>
              {pinned.slice(1).map(p => (
                <div key={p.id} className="rounded-xl p-2.5 text-xs text-white/80"
                  style={{ background: 'rgba(245,166,35,0.05)', border: '1px solid rgba(245,166,35,0.1)' }}>
                  <div className="flex items-center gap-1 text-[9px] font-bold uppercase mb-1" style={{ color: '#F5A623' }}>
                    <span>{p.nickname}</span>
                    {p.admin && <span className="px-1 py-0.5 rounded text-[8px] bg-red-500/80 text-white">АДМИН</span>}
                    <span className="ml-auto text-white/30">{parseTime(p.createdAt)}</span>
                  </div>
                  {p.text && <p>{p.text}</p>}
                  {p.image && <img src={p.image} alt="" className="mt-1 rounded-lg max-h-24 object-cover" />}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 opacity-50">
            <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.05)' }}>
              <MessageSquare className="h-6 w-6 text-white/30" />
            </div>
            <p className="text-sm font-semibold text-white/30">Напишите первым!</p>
          </div>
        ) : (
          messages.map(m => {
            const isMine = m.mine
            const isAdmin = m.admin
            const profileLink = isAdmin || m.playerId === null ? "" : isMine ? "/profile" : `/player/${m.playerId}`
            const Wrap = ({ className, children }: { className?: string; children: React.ReactNode }) =>
              profileLink ? <Link href={profileLink} className={className}>{children}</Link> : <div className={className}>{children}</div>

            return (
              <div key={m.id} className={cn("flex max-w-[82%]", isMine ? "ml-auto flex-row-reverse" : "mr-auto")}>
                {!isMine && (
                  <Wrap className="shrink-0 mt-auto mb-0.5 mx-1.5">
                    {m.avatar ? (
                      <img src={m.avatar} alt="" className="h-7 w-7 rounded-full object-cover" />
                    ) : (
                      <div className="h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold"
                        style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.5)' }}>
                        {(m.nickname || "?")[0]}
                      </div>
                    )}
                  </Wrap>
                )}

                <div className={cn("flex flex-col gap-0.5", isMine ? "items-end" : "items-start")}>
                  {!isMine && (
                    <div className="flex items-center gap-1.5 px-1 flex-wrap">
                      <Wrap>
                        <span className={cn("text-[10px] font-bold", isAdmin ? "text-red-400" : "text-white/60 hover:text-white transition-colors")}>
                          {isAdmin ? "Администратор" : m.nickname}
                        </span>
                      </Wrap>
                      {m.verified && !isAdmin && (
                        <div className="w-2.5 h-2.5 rounded-full flex items-center justify-center" style={{ background: '#F5A623' }}>
                          <svg className="h-1.5 w-1.5 text-[#080C18]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                        </div>
                      )}
                      {!isAdmin && <RankBadge rating={m.rating || 1000} className="scale-75 origin-left -ml-1" />}
                      <span className="text-[9px] text-white/20 ml-0.5">{parseTime(m.createdAt)}</span>
                    </div>
                  )}

                  <div className={cn("rounded-2xl px-3 py-2 text-sm", isMine ? "rounded-br-sm" : "rounded-bl-sm")}
                    style={isAdmin
                      ? { background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.25)', color: 'white' }
                      : isMine
                        ? { background: 'linear-gradient(135deg, #F5A623, #E38A0E)', color: '#080C18' }
                        : { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.85)' }
                    }>
                    {m.text && <p className="break-words leading-snug">{m.text}</p>}
                    {m.image && <img src={m.image} alt="" className="mt-1.5 rounded-xl max-w-full h-auto max-h-48 object-cover" />}
                    {isMine && (
                      <p className="text-[9px] text-right mt-0.5 -mb-0.5 font-semibold opacity-60">{parseTime(m.createdAt)}</p>
                    )}
                  </div>
                </div>
              </div>
            )
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div className="shrink-0 px-3 py-2.5"
        style={{ background: 'rgba(8,12,24,0.95)', backdropFilter: 'blur(20px)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <form onSubmit={handleSend} className="flex items-center gap-1.5">
          <button type="button" onClick={() => fileInputRef.current?.click()} disabled={sendMsg.isPending}
            className="h-10 w-10 rounded-full flex-shrink-0 flex items-center justify-center transition-colors"
            style={{ background: 'rgba(255,255,255,0.05)' }}>
            <ImageIcon className="h-4.5 w-4.5 text-white/50" />
          </button>

          <Popover>
            <PopoverTrigger asChild>
              <button type="button" className="h-10 w-10 rounded-full flex-shrink-0 flex items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.05)' }}>
                <Smile className="h-4.5 w-4.5 text-white/50" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-2 rounded-2xl shadow-xl" side="top" align="start"
              style={{ background: '#101524', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="grid grid-cols-6 gap-1">
                {EMOJIS.map(emoji => (
                  <button key={emoji} type="button" onClick={() => setText(prev => prev + emoji)}
                    className="h-8 flex items-center justify-center rounded-lg text-lg transition-colors hover:bg-white/10">
                    {emoji}
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          <Input value={text} onChange={e => setText(e.target.value)} placeholder="Сообщение..."
            className="h-10 rounded-full px-4 font-medium text-white placeholder:text-white/25"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }} />

          <button type="submit" disabled={!text.trim() || sendMsg.isPending}
            className="h-10 w-10 flex-shrink-0 rounded-full flex items-center justify-center transition-all active:scale-90 disabled:opacity-40"
            style={{ background: 'linear-gradient(135deg, #F5A623, #E38A0E)' }}>
            {sendMsg.isPending
              ? <Loader2 className="h-4 w-4 animate-spin text-[#080C18]" />
              : <Send className="h-4 w-4 text-[#080C18] ml-0.5" />
            }
          </button>
        </form>
      </div>
    </div>
  )
}
