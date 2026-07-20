import React from 'react';
import { Swords, Trophy, MessageCircle, User, Ticket, Gift, Zap } from 'lucide-react';

export default function Street() {
  return (
    <div className="w-[390px] h-[844px] bg-black text-white font-sans flex flex-col relative select-none uppercase tracking-tighter">
      {/* 1. Header bar */}
      <header className="px-5 py-6 flex items-end justify-between border-b-2 border-white/20 shrink-0 mt-8">
        <div className="text-5xl font-black tracking-[-0.08em] leading-[0.8]">
          TOBDO
        </div>
        <div className="px-3 py-1 bg-black border-2 border-[#C8FF00] text-[#C8FF00] font-black text-lg tracking-tight mb-1">
          500 ₽
        </div>
      </header>

      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Decorative Grid Lines Background */}
        <div className="absolute inset-0 pointer-events-none opacity-20">
          <div className="absolute left-1/4 top-0 bottom-0 w-px bg-white/20"></div>
          <div className="absolute left-2/4 top-0 bottom-0 w-px bg-white/20"></div>
          <div className="absolute left-3/4 top-0 bottom-0 w-px bg-white/20"></div>
        </div>

        {/* 2. Player hero card */}
        <div className="px-5 pt-8 pb-6 flex flex-col gap-6 relative shrink-0 z-10">
          <div className="absolute right-2 top-10 text-[#C8FF00] font-black text-sm opacity-60 rotate-90 origin-right">
            - 01 -
          </div>
          
          <div className="flex flex-col">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white text-black font-black text-3xl flex items-center justify-center shrink-0 border-2 border-black">
                P
              </div>
              <div className="text-6xl font-black leading-[0.8] uppercase truncate overflow-hidden tracking-[-0.05em] mt-2">
                PLAYER
              </div>
            </div>
            <div className="text-[#C8FF00] font-black text-2xl tracking-tighter pl-[60px] mt-1">
              RATING 1200
            </div>
          </div>

          <div className="grid grid-cols-4 mt-2 border-t-[3px] border-[#C8FF00] bg-[#C8FF00]/10 border-b-[3px]">
            <div className="flex flex-col border-r-[3px] border-[#C8FF00] p-2 pt-3 pb-2">
              <div className="text-[11px] text-[#C8FF00] uppercase font-black tracking-widest leading-none mb-1">K/D</div>
              <div className="text-[28px] font-black text-white leading-[0.85] tracking-tighter">0.00</div>
            </div>
            <div className="flex flex-col border-r-[3px] border-[#C8FF00] p-2 pt-3 pb-2">
              <div className="text-[11px] text-[#C8FF00] uppercase font-black tracking-widest leading-none mb-1">WINS</div>
              <div className="text-[28px] font-black text-white leading-[0.85] tracking-tighter">0</div>
            </div>
            <div className="flex flex-col border-r-[3px] border-[#C8FF00] p-2 pt-3 pb-2">
              <div className="text-[11px] text-[#C8FF00] uppercase font-black tracking-widest leading-none mb-1">GAMES</div>
              <div className="text-[28px] font-black text-white leading-[0.85] tracking-tighter">0</div>
            </div>
            <div className="flex flex-col p-2 pt-3 pb-2 bg-[#C8FF00]">
              <div className="text-[11px] text-black uppercase font-black tracking-widest leading-none mb-1">WINRATE</div>
              <div className="text-[28px] font-black text-black leading-[0.85] tracking-tighter">0%</div>
            </div>
          </div>
        </div>

        {/* 3. Daily reward banner */}
        <div className="px-5 shrink-0 relative z-10">
          <div className="bg-white text-black w-full flex items-center justify-between p-1 pl-3">
            <div className="flex items-center gap-2">
              <Gift className="w-5 h-5 stroke-[3]" />
              <span className="font-black text-[13px] uppercase tracking-wide mt-0.5">НАГРАДА: +50 ₽</span>
            </div>
            <button className="bg-black text-[#C8FF00] px-4 py-2 text-xs font-black uppercase tracking-widest hover:bg-[#C8FF00] hover:text-black transition-colors">
              ЗАБРАТЬ
            </button>
          </div>
        </div>

        {/* 4. Battle Pass card */}
        <div className="px-5 shrink-0 mt-5 relative z-10">
          <div className="border-[3px] border-[#C8FF00] p-4 flex items-center justify-between bg-black relative">
            <div className="absolute -top-3 -right-3 w-6 h-6 border-[3px] border-[#C8FF00] bg-black"></div>
            <div className="absolute -bottom-3 -left-3 w-6 h-6 border-[3px] border-[#C8FF00] bg-black"></div>
            
            <div className="flex items-center gap-4">
              <div className="bg-[#C8FF00] p-2">
                <Ticket className="w-8 h-8 text-black stroke-[2.5]" />
              </div>
              <div className="flex flex-col">
                <span className="text-3xl font-black text-white uppercase leading-[0.9] tracking-tighter">BATTLE PASS</span>
                <span className="text-[11px] font-black text-white/50 uppercase tracking-[0.15em] mt-1">БОЕВЫЕ ЗАДАЧИ И НАГРАДЫ</span>
              </div>
            </div>
          </div>
        </div>

        {/* 5. FACEIT queue section */}
        <div className="px-5 shrink-0 mt-auto mb-8 flex flex-col relative pt-12 z-10">
          <div className="absolute right-2 top-8 text-white/40 font-black text-sm rotate-90 origin-right">
            - 02 -
          </div>
          
          <div className="text-[13px] font-black text-[#C8FF00] mb-3 tracking-[0.3em]">БЫСТРЫЙ МАТЧ</div>
          
          <button className="w-full h-20 bg-[#C8FF00] text-black font-black text-3xl uppercase flex items-center justify-center gap-3 group relative overflow-hidden">
            <div className="absolute inset-0 bg-white translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out"></div>
            <Zap className="w-8 h-8 fill-black relative z-10" />
            <span className="relative z-10 tracking-tighter mt-1">НАЙТИ МАТЧ</span>
          </button>
        </div>
      </div>

      {/* 6. Bottom navigation */}
      <nav className="h-[90px] border-t-[3px] border-white/20 bg-black flex items-start justify-around shrink-0 px-2 pt-1 pb-safe relative z-20">
        <button className="flex-1 h-16 flex items-center justify-center relative">
          <div className="absolute top-[-4px] w-full h-[3px] bg-[#C8FF00]"></div>
          <Swords className="w-7 h-7 text-[#C8FF00] stroke-[2.5]" />
        </button>
        <button className="flex-1 h-16 flex items-center justify-center opacity-40 hover:opacity-100 transition-opacity">
          <Trophy className="w-7 h-7 text-white stroke-[2.5]" />
        </button>
        <button className="flex-1 h-16 flex items-center justify-center opacity-40 hover:opacity-100 transition-opacity relative">
          <MessageCircle className="w-7 h-7 text-white stroke-[2.5]" />
          <div className="absolute top-3 right-5 w-2 h-2 bg-[#C8FF00] rounded-full"></div>
        </button>
        <button className="flex-1 h-16 flex items-center justify-center opacity-40 hover:opacity-100 transition-opacity">
          <User className="w-7 h-7 text-white stroke-[2.5]" />
        </button>
      </nav>
    </div>
  );
}
