import * as React from "react"
import { Link, useLocation } from "wouter"
import { Swords, MessageSquare, User, Trophy, Plus } from "lucide-react"
import { cn, formatGold } from "@/lib/utils"
import { useGetMe } from "@workspace/api-client-react"
import { ShopModal } from "@/components/ShopModal"

interface ShellProps {
  children: React.ReactNode
}

const navItems = [
  { href: "/", label: "Арена", icon: Swords },
  { href: "/top", label: "Топ", icon: Trophy },
  { href: "/chat", label: "Чат", icon: MessageSquare },
  { href: "/profile", label: "Профиль", icon: User },
]

export function Shell({ children }: ShellProps) {
  const [location] = useLocation()
  const { data: me } = useGetMe()
  const [shopOpen, setShopOpen] = React.useState(false)

  const isActive = (href: string) =>
    location === href || (href !== "/" && location.startsWith(href))

  return (
    <div className="flex min-h-[100dvh] flex-col bg-background">
      {/* Top brand bar */}
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between px-5"
        style={{ background: 'rgba(8,12,24,0.85)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}
      >
        <Link href="/" className="flex items-center gap-0.5">
          <span className="font-display text-xl font-bold tracking-tight" style={{ color: '#F5A623' }}>TOBDO</span>
          <span className="font-display text-xl font-light tracking-tight text-white/90 ml-1">ARENA</span>
        </Link>
        <button
          onClick={() => setShopOpen(true)}
          className="group flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 text-sm transition-all active:scale-95 cursor-pointer"
          style={{ background: 'rgba(245,166,35,0.12)', border: '1px solid rgba(245,166,35,0.25)' }}
        >
          <div className="flex h-6 w-6 items-center justify-center rounded-full font-black"
            style={{ background: 'linear-gradient(135deg, #F5A623, #E38A0E)' }}>
            <Plus className="h-3.5 w-3.5 text-[#080C18]" />
          </div>
          <span className="font-semibold text-white/90">
            {me ? formatGold(me.goldBalance) : "—"}
          </span>
          <span className="font-bold" style={{ color: '#F5A623' }}>₽</span>
        </button>
      </header>

      <ShopModal open={shopOpen} onOpenChange={setShopOpen} />

      {/* Main content */}
      <main className="w-full max-w-full flex-1 overflow-x-hidden pb-28">
        {children}
      </main>

      {/* Bottom navigation — floating pill */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 pb-[env(safe-area-inset-bottom)] px-4 pb-4">
        <div
          className="mx-auto flex max-w-sm items-center justify-between px-2 py-2"
          style={{
            background: 'rgba(12,17,32,0.85)',
            backdropFilter: 'blur(24px)',
            borderRadius: '9999px',
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: '0 20px 48px -8px rgba(0,0,0,0.6), 0 0 0 0.5px rgba(255,255,255,0.04) inset',
          }}
        >
          {navItems.map((item) => {
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative flex flex-1 flex-col items-center justify-center gap-1 transition-all",
                  active ? "text-[#F5A623]" : "text-white/35 hover:text-white/70",
                )}
              >
                <span
                  className={cn(
                    "flex items-center justify-center gap-2 transition-all duration-200",
                    active
                      ? "rounded-full px-4 py-2.5"
                      : "rounded-full px-3 py-2.5",
                  )}
                  style={active ? {
                    background: 'rgba(245,166,35,0.15)',
                    border: '1px solid rgba(245,166,35,0.25)',
                  } : {}}
                >
                  <item.icon className={cn("h-[18px] w-[18px]", active && "drop-shadow-[0_0_6px_rgba(245,166,35,0.5)]")} />
                  {active && (
                    <span className="text-[12px] font-semibold leading-none" style={{ color: '#F5A623' }}>
                      {item.label}
                    </span>
                  )}
                </span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
