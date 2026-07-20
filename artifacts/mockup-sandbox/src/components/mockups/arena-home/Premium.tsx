import React from 'react';
import { Swords, Trophy, MessageCircle, User, Ticket, Gift, Flame } from 'lucide-react';

export default function Premium() {
  return (
    <div 
      className="w-[390px] h-[844px] bg-[#080C18] text-white relative overflow-hidden flex flex-col"
      style={{ 
        fontFamily: "'DM Sans', sans-serif",
        backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(245, 166, 35, 0.12) 0%, #080C18 60%)' 
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&display=swap');
        
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      {/* HEADER */}
      <header className="flex justify-between items-center px-6 pt-14 pb-4 z-10 relative">
        <div className="text-xl tracking-tighter flex items-center">
          <span className="font-bold text-[#F5A623]">TOBDO</span>
          <span className="font-light text-white/90 ml-1">ARENA</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1 bg-white/5 border border-white/10 rounded-full backdrop-blur-md">
            <Trophy className="w-3.5 h-3.5 text-white/70" />
            <span className="text-sm font-semibold text-white/90">1200</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-[#F5A623]/20 to-[#F5A623]/5 border border-[#F5A623]/30 rounded-full backdrop-blur-md shadow-[0_0_10px_rgba(245,166,35,0.1)]">
            <span className="text-sm font-bold text-[#F5A623]">500 ₽</span>
          </div>
        </div>
      </header>

      <main className="flex-1 px-6 flex flex-col gap-6 z-10 pb-28 overflow-y-auto hide-scrollbar">
        
        {/* DAILY REWARD (Floating Pill at top) */}
        <div className="flex justify-center -mt-1">
          <div className="flex items-center justify-between w-max gap-4 px-4 py-2 bg-white/5 border border-white/10 rounded-full backdrop-blur-xl shadow-[0_8px_32px_-4px_rgba(245,166,35,0.15)]">
            <div className="flex items-center gap-2.5">
              <Gift className="w-4 h-4 text-[#F5A623]" />
              <span className="text-sm font-medium text-white/90">Ежедневная награда: <span className="text-[#F5A623] font-bold">+50 ₽</span></span>
            </div>
            <button className="text-[11px] uppercase tracking-wider font-bold text-[#080C18] bg-gradient-to-r from-[#F5A623] to-[#FFD572] px-3 py-1 rounded-full shadow-[0_0_12px_rgba(245,166,35,0.4)] hover:shadow-[0_0_16px_rgba(245,166,35,0.6)] transition-shadow">
              Забрать
            </button>
          </div>
        </div>

        {/* HERO CARD */}
        <div className="relative rounded-[32px] p-7 overflow-hidden bg-[#101524]/60 border border-white/5 backdrop-blur-2xl shadow-2xl group">
          <div className="absolute inset-0 bg-gradient-to-br from-white/[0.08] to-transparent pointer-events-none" />
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#F5A623] rounded-full blur-[100px] opacity-20 pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-[#080C18] rounded-full blur-[60px] opacity-80 pointer-events-none" />
          
          <div className="flex items-center gap-5 mb-8 relative z-10">
            <div className="w-[72px] h-[72px] rounded-full p-[2px] bg-gradient-to-b from-[#F5A623] to-[#F5A623]/10 shadow-[0_0_20px_rgba(245,166,35,0.25)]">
              <div className="w-full h-full rounded-full bg-[#080C18] flex items-center justify-center border border-white/10 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-tr from-[#F5A623]/20 to-transparent opacity-50" />
                <span className="text-3xl font-bold text-white relative z-10 drop-shadow-md">P</span>
              </div>
            </div>
            <div>
              <h2 className="text-[28px] leading-none font-bold text-white mb-2 tracking-tight">player</h2>
              <div className="inline-flex items-center px-2 py-0.5 rounded text-[10px] uppercase tracking-widest font-bold text-[#F5A623] bg-[#F5A623]/10 border border-[#F5A623]/20">
                Premium
              </div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 relative z-10">
            <div className="flex flex-col items-center">
              <span className="text-3xl font-bold text-white tracking-tighter">0.00</span>
              <span className="text-[10px] uppercase tracking-widest text-white/40 mt-1">K/D</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-3xl font-bold text-white tracking-tighter">0</span>
              <span className="text-[10px] uppercase tracking-widest text-white/40 mt-1">Wins</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-3xl font-bold text-white tracking-tighter">0</span>
              <span className="text-[10px] uppercase tracking-widest text-white/40 mt-1">Games</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-3xl font-bold text-[#F5A623] tracking-tighter drop-shadow-[0_0_8px_rgba(245,166,35,0.4)]">0%</span>
              <span className="text-[10px] uppercase tracking-widest text-white/40 mt-1">Winrate</span>
            </div>
          </div>
        </div>

        {/* BATTLE PASS */}
        <div className="relative rounded-[28px] p-6 overflow-hidden bg-[#161311] border border-[#F5A623]/20 flex items-center justify-between cursor-pointer shadow-xl group">
          {/* Diagonal stripe pattern */}
          <div className="absolute inset-0 opacity-20" 
               style={{ backgroundImage: 'repeating-linear-gradient(-45deg, transparent, transparent 10px, #F5A623 10px, #F5A623 11px)' }} />
          <div className="absolute inset-0 bg-gradient-to-r from-[#161311] via-[#161311]/90 to-transparent" />
          
          <div className="flex items-center gap-5 relative z-10">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#F5A623] to-[#B06B08] flex items-center justify-center shadow-[0_8px_20px_rgba(245,166,35,0.3)] border border-white/20">
              <Ticket className="w-7 h-7 text-[#080C18]" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-1 drop-shadow-sm">Battle Pass</h3>
              <p className="text-xs text-white/60 font-medium">Боевые задачи и награды</p>
            </div>
          </div>
          <div className="relative z-10 w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[#F5A623] backdrop-blur-md shadow-inner group-hover:scale-110 transition-transform">
            <Flame className="w-5 h-5 drop-shadow-[0_0_5px_rgba(245,166,35,0.8)]" />
          </div>
        </div>

        {/* QUEUE SECTION */}
        <div className="mt-2 relative">
          <div className="flex items-center gap-3 mb-5 px-1">
            <div className="w-1 h-5 bg-[#F5A623] rounded-full shadow-[0_0_12px_rgba(245,166,35,0.8)]" />
            <h3 className="text-[13px] font-bold text-white tracking-[0.2em] uppercase opacity-90">Быстрый матч</h3>
          </div>
          
          <button className="w-full relative group overflow-hidden rounded-full p-[1px] transform active:scale-[0.98] transition-transform">
            <div className="absolute inset-0 bg-gradient-to-r from-[#F5A623] via-[#FFE898] to-[#F5A623] rounded-full opacity-80" />
            <div className="relative w-full py-5 bg-gradient-to-r from-[#F5A623] to-[#E38A0E] rounded-full flex items-center justify-center gap-3 shadow-[0_12px_40px_-10px_rgba(245,166,35,0.6)]">
              <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent rounded-full" />
              <Swords className="w-7 h-7 text-[#080C18] relative z-10" />
              <span className="text-xl font-extrabold text-[#080C18] uppercase tracking-wider relative z-10">Найти матч</span>
            </div>
          </button>
        </div>

      </main>

      {/* BOTTOM NAV */}
      <nav className="absolute bottom-8 left-6 right-6 z-20">
        <div className="flex items-center justify-between px-2 py-2 bg-[#0C1120]/80 border border-white/10 backdrop-blur-2xl rounded-full shadow-[0_20px_40px_-10px_rgba(0,0,0,0.5)]">
          <button className="flex flex-col items-center justify-center relative group">
            <div className="absolute inset-0 bg-[#F5A623]/20 rounded-full blur-md opacity-100" />
            <div className="relative flex items-center justify-center gap-2.5 px-5 py-3 bg-[#F5A623]/15 rounded-full border border-[#F5A623]/30 shadow-[inset_0_1px_4px_rgba(245,166,35,0.2)]">
              <Swords className="w-5 h-5 text-[#F5A623] drop-shadow-[0_0_8px_rgba(245,166,35,0.5)]" />
              <span className="text-sm font-bold text-[#F5A623]">Арена</span>
            </div>
          </button>
          
          <button className="flex flex-col items-center justify-center p-3 text-white/40 hover:text-white transition-colors w-16">
            <Trophy className="w-[22px] h-[22px] mb-1.5" />
            <span className="text-[10px] font-medium tracking-wide">Топ</span>
          </button>
          
          <button className="flex flex-col items-center justify-center p-3 text-white/40 hover:text-white transition-colors w-16">
            <MessageCircle className="w-[22px] h-[22px] mb-1.5" />
            <span className="text-[10px] font-medium tracking-wide">Чат</span>
          </button>
          
          <button className="flex flex-col items-center justify-center p-3 text-white/40 hover:text-white transition-colors w-16">
            <User className="w-[22px] h-[22px] mb-1.5" />
            <span className="text-[10px] font-medium tracking-wide">Профиль</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
