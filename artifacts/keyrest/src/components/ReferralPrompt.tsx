import { useState } from "react"
import { Users, Loader2, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { useQueryClient } from "@tanstack/react-query"
import { useGetMe, useRedeemReferral, getGetMeQueryKey } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"

const STORAGE_KEY = "tobdo-ref-prompt-done"

export function ReferralPrompt() {
  const { data: me } = useGetMe()
  const qc = useQueryClient()
  const { toast } = useToast()
  const redeem = useRedeemReferral()
  const [code, setCode] = useState("")
  const [dismissed, setDismissed] = useState(() => localStorage.getItem(STORAGE_KEY) === "1")

  const open = !dismissed && !!me && !me.referredBy && me.minerCount === 0

  const close = () => { localStorage.setItem(STORAGE_KEY, "1"); setDismissed(true) }

  const submit = () => {
    const value = code.trim()
    if (!value) return
    redeem.mutate({ data: { code: value } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetMeQueryKey() })
        toast({ title: "Код принят!", description: "Реферальный код применён." })
        close()
      },
      onError: () => toast({ title: "Не удалось применить", description: "Проверьте код.", variant: "destructive" })
    })
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-4 sm:items-center"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
      <div className="w-full max-w-sm rounded-3xl p-6 space-y-5"
        style={{ background: '#101524', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 32px 80px rgba(0,0,0,0.8)' }}>
        
        {/* Close */}
        <div className="flex items-center justify-between">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(245,166,35,0.1)', border: '1px solid rgba(245,166,35,0.2)' }}>
            <Users className="h-6 w-6" style={{ color: '#F5A623' }} />
          </div>
          <button onClick={close} className="w-9 h-9 rounded-xl flex items-center justify-center text-white/40 hover:text-white transition-colors"
            style={{ background: 'rgba(255,255,255,0.05)' }}>
            <X className="h-4 w-4" />
          </button>
        </div>

        <div>
          <h2 className="text-lg font-display font-bold text-white">Есть реферальный код?</h2>
          <p className="text-sm text-white/45 mt-1 leading-relaxed">Если друг пригласил вас — введите его код. Позже это можно сделать в профиле.</p>
        </div>

        <Input
          placeholder="Напр. REST-XXXXX"
          value={code}
          onChange={e => setCode(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && submit()}
          className="h-12 rounded-xl font-mono text-white placeholder:text-white/25"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
        />

        <div className="flex gap-2">
          <button onClick={close}
            className="flex-1 h-12 rounded-xl text-sm font-semibold text-white/50 transition-all"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
            Пропустить
          </button>
          <button onClick={submit} disabled={!code.trim() || redeem.isPending}
            className="flex-1 h-12 rounded-xl text-sm font-bold text-[#080C18] transition-all active:scale-[0.97] disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, #F5A623, #E38A0E)' }}>
            {redeem.isPending ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : "Применить"}
          </button>
        </div>
      </div>
    </div>
  )
}
