import React from 'react';
import { Trophy, MessageCircle, User, Ticket, Gift, Crosshair, Radar, Target } from 'lucide-react';

export default function Tactical() {
  return (
    <div className="w-[390px] h-[844px] bg-[#0D0F14] text-white flex flex-col font-mono relative overflow-hidden"
         style={{ 
           backgroundImage: `
             linear-gradient(rgba(255, 107, 0, 0.07) 1px, transparent 1px),
             linear-gradient(90deg, rgba(255, 107, 0, 0.07) 1px, transparent 1px)
           `,
           backgroundSize: '20px 20px',
           backgroundPosition: '-1px -1px'
         }}>
         
         {/* HUD Corner Accents */}
         <div className="absolute inset-0 pointer-events-none z-0">
           <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-[#FF6B00]/40" />
           <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-[#FF6B00]/40" />
           <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-[#FF6B00]/40" />
           <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-[#FF6B00]/40" />
         </div>
         
         {/* HEADER */}
         <div className="px-5 pt-14 pb-4 flex justify-between items-center border-b border-[#FF6B00]/30 bg-[#0D0F14]/90 backdrop-blur z-10 relative shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
           <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#FF6B00]/50 to-transparent" />
           <div className="flex items-center gap-2">
             <div className="text-xl font-bold tracking-widest shadow-sm">
               <span className="text-[#FF6B00]">TOBDO</span> <span className="text-white">ARENA</span>
             </div>
             <div className="flex items-center gap-1.5 ml-2 text-[10px] text-[#00D4FF] border border-[#00D4FF]/30 px-1.5 py-0.5 bg-[#00D4FF]/5">
               <div className="w-1.5 h-1.5 bg-[#00D4FF] rounded-none animate-pulse" />
               <span className="leading-none mt-[1px]">ОНЛАЙН</span>
             </div>
           </div>
           <div className="flex items-center gap-2 px-3 py-1.5 bg-[#FF6B00]/10 border border-[#FF6B00]/40 rounded-none shadow-[inset_0_0_10px_rgba(255,107,0,0.1)]">
             <span className="text-[#FF6B00] font-bold text-sm leading-none">500 ₽</span>
           </div>
         </div>

         {/* MAIN CONTENT */}
         <div className="flex-1 px-5 py-5 space-y-4 overflow-hidden z-10 flex flex-col">
           
           {/* PLAYER HERO CARD */}
           <div className="bg-[#0D0F14] border border-[#FF6B00]/30 border-l-4 border-l-[#FF6B00] p-4 flex flex-col gap-4 relative shadow-[0_4px_15px_rgba(0,0,0,0.6)] group">
             {/* Decorative background element */}
             <div className="absolute -right-6 -top-6 text-[#FF6B00]/5 rotate-45 pointer-events-none">
               <Radar size={120} strokeWidth={1} />
             </div>
             
             <div className="flex items-center gap-4 relative z-10">
               <div className="w-14 h-14 bg-[#FF6B00]/10 border border-[#FF6B00]/60 flex items-center justify-center text-[#FF6B00] font-bold text-2xl relative shadow-[inset_0_0_15px_rgba(255,107,0,0.2)]">
                 <div className="absolute top-0 left-0 w-1.5 h-1.5 bg-[#FF6B00]" />
                 <div className="absolute top-0 right-0 w-1.5 h-1.5 bg-[#FF6B00]" />
                 <div className="absolute bottom-0 left-0 w-1.5 h-1.5 bg-[#FF6B00]" />
                 <div className="absolute bottom-0 right-0 w-1.5 h-1.5 bg-[#FF6B00]" />
                 P
               </div>
               <div className="flex-1">
                 <div className="text-[10px] text-white/40 uppercase tracking-[0.2em] mb-0.5">Оперативник</div>
                 <div className="text-xl font-bold text-white uppercase tracking-wider">player</div>
               </div>
               <div className="text-right border-l border-[#FF6B00]/20 pl-4 py-1">
                 <div className="text-[10px] text-white/40 uppercase tracking-[0.2em] mb-0.5">Рейтинг</div>
                 <div className="text-[#FF6B00] font-bold text-xl drop-shadow-[0_0_5px_rgba(255,107,0,0.5)]">1200</div>
               </div>
             </div>
             
             <div className="grid grid-cols-4 gap-2 relative z-10 pt-4 border-t border-[#FF6B00]/20 mt-1">
               <div className="flex flex-col">
                 <span className="text-[9px] text-[#00D4FF]/60 uppercase tracking-[0.1em] mb-1">K/D</span>
                 <span className="text-[#00D4FF] font-bold text-base drop-shadow-[0_0_5px_rgba(0,212,255,0.3)]">0.00</span>
               </div>
               <div className="flex flex-col">
                 <span className="text-[9px] text-[#00D4FF]/60 uppercase tracking-[0.1em] mb-1">Победы</span>
                 <span className="text-[#00D4FF] font-bold text-base drop-shadow-[0_0_5px_rgba(0,212,255,0.3)]">0</span>
               </div>
               <div className="flex flex-col">
                 <span className="text-[9px] text-[#00D4FF]/60 uppercase tracking-[0.1em] mb-1">Матчи</span>
                 <span className="text-[#00D4FF] font-bold text-base drop-shadow-[0_0_5px_rgba(0,212,255,0.3)]">0</span>
               </div>
               <div className="flex flex-col">
                 <span className="text-[9px] text-[#00D4FF]/60 uppercase tracking-[0.1em] mb-1">Winrate</span>
                 <span className="text-[#00D4FF] font-bold text-base drop-shadow-[0_0_5px_rgba(0,212,255,0.3)]">0%</span>
               </div>
             </div>
           </div>

           {/* DAILY REWARD */}
           <div className="bg-[#0D0F14] border border-[#FF6B00]/30 border-l-2 border-l-[#FF6B00]/60 p-3 flex justify-between items-center shadow-[0_4px_10px_rgba(0,0,0,0.4)]">
             <div className="flex items-center gap-3">
               <Gift size={18} className="text-[#FF6B00]" />
               <span className="text-[11px] text-white/70 uppercase tracking-widest mt-[2px]">
                 Ежедневная: <span className="text-[#FF6B00] font-bold ml-1">+50 ₽</span>
               </span>
             </div>
             <button className="px-4 py-1.5 bg-[#FF6B00] text-[#0D0F14] text-[10px] font-bold uppercase tracking-widest hover:bg-white hover:text-[#0D0F14] transition-colors focus:outline-none">
               Забрать
             </button>
           </div>

           {/* BATTLE PASS */}
           <div className="bg-[#0D0F14] border border-[#FF6B00]/30 border-l-2 border-l-[#00D4FF] p-3 flex items-center gap-3 shadow-[0_4px_10px_rgba(0,0,0,0.4)] relative overflow-hidden">
             <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-[#00D4FF]/5 to-transparent pointer-events-none" />
             <div className="w-11 h-11 bg-[#00D4FF]/10 border border-[#00D4FF]/30 flex items-center justify-center">
               <Ticket size={22} className="text-[#00D4FF]" />
             </div>
             <div className="flex flex-col justify-center">
               <div className="text-[13px] font-bold text-white uppercase tracking-[0.15em] mb-0.5">Battle Pass</div>
               <div className="text-[9px] text-white/50 uppercase tracking-widest">Боевые задачи и награды</div>
             </div>
           </div>

           {/* FAST QUEUE */}
           <div className="mt-auto mb-1 flex flex-col gap-3">
             <div className="text-[10px] text-[#FF6B00] font-bold uppercase tracking-[0.25em] flex items-center gap-2">
               <span className="w-2 h-2 bg-[#FF6B00]" />
               <span className="w-[1px] h-3 bg-[#FF6B00]/50" />
               БЫСТРЫЙ МАТЧ
             </div>
             <div className="bg-[#0D0F14] border border-[#FF6B00]/40 p-1 relative shadow-[0_0_20px_rgba(255,107,0,0.15)] group hover:border-[#FF6B00] transition-colors">
               <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-[#FF6B00] z-20 pointer-events-none" />
               <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-[#FF6B00] z-20 pointer-events-none" />
               <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-[#FF6B00] z-20 pointer-events-none" />
               <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-[#FF6B00] z-20 pointer-events-none" />
               
               <button className="w-full bg-[#FF6B00] text-[#0D0F14] font-bold text-lg py-4 flex items-center justify-center gap-3 uppercase tracking-[0.2em] relative overflow-hidden focus:outline-none">
                 <div className="absolute inset-0 bg-white/20 translate-y-[100%] group-hover:translate-y-[0%] transition-transform duration-300 ease-out" />
                 <Crosshair size={22} strokeWidth={2.5} className="relative z-10" />
                 <span className="relative z-10">НАЙТИ МАТЧ</span>
               </button>
             </div>
           </div>

         </div>

         {/* BOTTOM NAV */}
         <div className="border-t border-[#FF6B00]/30 bg-[#0D0F14]/95 backdrop-blur pb-8 pt-3 px-6 flex justify-between z-20 relative">
           <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#FF6B00]/40 to-transparent" />
           
           <button className="flex flex-col items-center gap-1.5 text-[#FF6B00] relative w-16">
             <div className="absolute -top-[13px] w-full h-[2px] bg-[#FF6B00] shadow-[0_0_10px_#FF6B00]" />
             <Target size={22} />
             <span className="text-[9px] uppercase tracking-widest font-bold">Арена</span>
           </button>
           
           <button className="flex flex-col items-center gap-1.5 text-white/30 hover:text-white/70 transition-colors w-16">
             <Trophy size={22} />
             <span className="text-[9px] uppercase tracking-widest">Топ</span>
           </button>
           
           <button className="flex flex-col items-center gap-1.5 text-white/30 hover:text-white/70 transition-colors relative w-16">
             <div className="absolute top-0 right-3 w-2 h-2 bg-[#FF6B00] border border-[#0D0F14] rounded-none animate-pulse" />
             <MessageCircle size={22} />
             <span className="text-[9px] uppercase tracking-widest">Чат</span>
           </button>
           
           <button className="flex flex-col items-center gap-1.5 text-white/30 hover:text-white/70 transition-colors w-16">
             <User size={22} />
             <span className="text-[9px] uppercase tracking-widest">Профиль</span>
           </button>
         </div>

    </div>
  );
}
