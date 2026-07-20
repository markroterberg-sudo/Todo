import * as React from "react"
import { useGetSupportTickets, useCreateSupportTicket, useGetSupportTicket, useSendSupportMessage, getGetSupportTicketsQueryKey, getGetSupportTicketQueryKey } from "@workspace/api-client-react"
import { useQueryClient } from "@tanstack/react-query"
import { Loader2, MessageSquare, Send, ArrowLeft, Plus, LifeBuoy, Circle } from "lucide-react"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"

const GLASS: React.CSSProperties = {
  background: 'rgba(16,21,36,0.6)',
  border: '1px solid rgba(255,255,255,0.06)',
  backdropFilter: 'blur(20px)',
}

export function SupportSection() {
  const qc = useQueryClient()
  const { toast } = useToast()
  const { data, isLoading } = useGetSupportTickets()
  const createTicket = useCreateSupportTicket()

  const [view, setView] = React.useState<'list' | 'create' | 'ticket'>('list')
  const [activeId, setActiveId] = React.useState<number | null>(null)
  const [category, setCategory] = React.useState<string | null>(null)
  const [text, setText] = React.useState("")

  const tickets = data?.tickets || []
  const categories = data?.categories || []

  const handleCreate = () => {
    if (!category || !text.trim()) return
    createTicket.mutate({ data: { category, text } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetSupportTicketsQueryKey() })
        setText(""); setCategory(null); setView('list')
        toast({ title: "Обращение создано" })
      },
      onError: (err: any) => toast({ title: "Ошибка", description: err.error, variant: "destructive" })
    })
  }

  if (isLoading) return (
    <div className="flex justify-center py-8">
      <Loader2 className="h-6 w-6 animate-spin" style={{ color: '#F5A623' }} />
    </div>
  )

  if (view === 'create') {
    return (
      <div className="rounded-3xl p-4 space-y-4" style={GLASS}>
        <div className="flex items-center gap-3">
          <button onClick={() => setView('list')}
            className="h-9 w-9 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.05)' }}>
            <ArrowLeft className="h-4 w-4 text-white/60" />
          </button>
          <h3 className="font-display font-bold text-white uppercase text-sm">Новое обращение</h3>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {categories.map(c => (
              <button key={c} onClick={() => setCategory(c)}
                className="h-10 rounded-xl text-xs font-bold transition-all"
                style={category === c
                  ? { background: 'rgba(245,166,35,0.15)', color: '#F5A623', border: '1px solid rgba(245,166,35,0.3)' }
                  : { background: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.07)' }
                }>
                {c}
              </button>
            ))}
          </div>
          <Input placeholder="Опишите проблему..." value={text} onChange={e => setText(e.target.value)}
            className="h-11 rounded-xl font-medium text-white placeholder:text-white/25"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }} />
          <button onClick={handleCreate} disabled={!category || !text.trim() || createTicket.isPending}
            className="w-full h-12 rounded-xl text-sm font-bold uppercase text-[#080C18] disabled:opacity-50 transition-all active:scale-[0.98]"
            style={{ background: 'linear-gradient(135deg, #F5A623, #E38A0E)' }}>
            {createTicket.isPending ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : "Создать обращение"}
          </button>
        </div>
      </div>
    )
  }

  if (view === 'ticket' && activeId) {
    return <TicketView ticketId={activeId} onBack={() => { setView('list'); setActiveId(null) }} />
  }

  return (
    <div className="rounded-3xl p-4 space-y-4" style={GLASS}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <LifeBuoy className="h-4 w-4" style={{ color: '#F5A623' }} />
          <span className="font-display font-bold text-white uppercase text-sm">Мои обращения</span>
        </div>
        <button onClick={() => setView('create')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold uppercase transition-all"
          style={{ background: 'rgba(245,166,35,0.1)', color: '#F5A623', border: '1px solid rgba(245,166,35,0.2)' }}>
          <Plus className="h-3.5 w-3.5" /> Создать
        </button>
      </div>

      {tickets.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-6 text-center">
          <MessageSquare className="h-8 w-8 text-white/15" />
          <p className="text-sm text-white/30">Нет активных обращений</p>
        </div>
      ) : (
        <div className="space-y-2">
          {tickets.map(t => {
            const statusMap = {
              closed: { label: 'Закрыто', color: 'rgba(255,255,255,0.3)' },
              answered: { label: 'Отвечено', color: '#4ade80' },
              open: { label: 'Открыто', color: '#facc15' },
            }
            const status = statusMap[t.status as keyof typeof statusMap] || statusMap.open
            return (
              <div key={t.id} onClick={() => { setActiveId(t.id); setView('ticket') }}
                className="flex items-center justify-between px-4 py-3 rounded-2xl cursor-pointer transition-all active:scale-[0.98]"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div>
                  <span className="text-sm font-semibold text-white">{t.category}</span>
                  <p className="text-[10px] text-white/30 mt-0.5">{t.createdAt}</p>
                </div>
                <span className="text-[10px] font-bold uppercase px-2 py-1 rounded-lg" style={{ color: status.color, background: `${status.color}18` }}>
                  {status.label}
                </span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function TicketView({ ticketId, onBack }: { ticketId: number, onBack: () => void }) {
  const { data, isLoading } = useGetSupportTicket(ticketId, { query: { queryKey: getGetSupportTicketQueryKey(ticketId), refetchInterval: 8000 } })
  const sendMsg = useSendSupportMessage()
  const qc = useQueryClient()
  const { toast } = useToast()
  const [text, setText] = React.useState("")
  const bottomRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }) }, [data?.messages])

  if (isLoading || !data) return <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" style={{ color: '#F5A623' }} /></div>

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    sendMsg.mutate({ id: ticketId, data: { text } }, {
      onSuccess: () => {
        setText("")
        qc.invalidateQueries({ queryKey: getGetSupportTicketQueryKey(ticketId) })
        qc.invalidateQueries({ queryKey: getGetSupportTicketsQueryKey() })
      },
      onError: (err: any) => toast({ title: "Ошибка", description: err.error, variant: "destructive" })
    })
  }

  return (
    <div className="flex flex-col rounded-3xl overflow-hidden" style={{ ...GLASS, height: 400 }}>
      <div className="flex items-center gap-3 px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(0,0,0,0.2)' }}>
        <button onClick={onBack} className="h-8 w-8 rounded-xl flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.06)' }}>
          <ArrowLeft className="h-4 w-4 text-white/60" />
        </button>
        <div>
          <h3 className="font-bold text-white text-sm">{data.category}</h3>
          <span className={cn("text-[10px] font-bold uppercase", data.status === 'closed' ? "text-white/30" : data.status === 'answered' ? "text-green-400" : "text-yellow-400")}>
            {data.status === 'closed' ? 'Закрыто' : data.status === 'answered' ? 'Ожидает ваших действий' : 'Ожидает ответа'}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {data.messages.map(m => (
          <div key={m.id} className={cn("flex flex-col max-w-[80%]", m.fromAdmin ? "mr-auto items-start" : "ml-auto items-end")}>
            <span className={cn("text-[10px] font-bold uppercase mb-1", m.fromAdmin ? "text-[#F5A623]" : "text-white/30")}>
              {m.fromAdmin ? "Поддержка" : "Вы"}
            </span>
            <div className="rounded-2xl px-3 py-2 text-sm"
              style={m.fromAdmin
                ? { background: 'rgba(245,166,35,0.08)', border: '1px solid rgba(245,166,35,0.15)', color: 'rgba(255,255,255,0.85)' }
                : { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.85)' }
              }>
              <p className="break-words">{m.text}</p>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {data.status !== 'closed' && (
        <div className="px-3 py-2.5" style={{ borderTop: '1px solid rgba(255,255,255,0.05)', background: 'rgba(0,0,0,0.2)' }}>
          <form onSubmit={handleSend} className="flex items-center gap-2">
            <Input value={text} onChange={e => setText(e.target.value)} placeholder="Сообщение..."
              className="h-9 rounded-xl text-sm font-medium text-white placeholder:text-white/25"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }} />
            <button type="submit" disabled={!text.trim() || sendMsg.isPending}
              className="h-9 w-9 flex-shrink-0 rounded-xl flex items-center justify-center disabled:opacity-40"
              style={{ background: 'linear-gradient(135deg, #F5A623, #E38A0E)' }}>
              {sendMsg.isPending ? <Loader2 className="h-4 w-4 animate-spin text-[#080C18]" /> : <Send className="h-4 w-4 text-[#080C18]" />}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
