import * as React from "react";
import { useGetArenaPass, useBuyArenaPass, useClaimPassTask, getGetArenaPassQueryKey, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Ticket, Check, Lock, Gift, Crown, Crosshair, Medal } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export default function Pass() {
  const { data: pass, isLoading } = useGetArenaPass({
    query: { queryKey: getGetArenaPassQueryKey() }
  });
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const buyPass = useBuyArenaPass();
  const claimTask = useClaimPassTask();

  if (isLoading || !pass) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin" style={{ color: '#F5A623' }} />
      </div>
    );
  }

  const handleBuyPass = () => {
    buyPass.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetArenaPassQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        toast({ title: "Пропуск приобретен!" });
      },
      onError: (err: any) => {
        toast({ title: "Ошибка", description: err.error || "Недостаточно средств", variant: "destructive" });
      }
    });
  };

  const handleClaim = (taskId: number) => {
    claimTask.mutate({ data: { taskId } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetArenaPassQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        toast({ title: "Награда получена!" });
      },
      onError: (err: any) => {
        toast({ title: "Ошибка", description: err.error, variant: "destructive" });
      }
    });
  };

  const freeTasks = pass.tasks.filter(t => !t.premium);
  const premiumTasks = pass.tasks.filter(t => t.premium);

  return (
    <div className="flex flex-col min-h-full pb-8">
      {/* Hero */}
      <div className="relative px-6 py-14 flex flex-col items-center justify-center overflow-hidden"
        style={{ background: 'linear-gradient(180deg, rgba(245,166,35,0.12) 0%, rgba(8,12,24,0) 100%)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>

        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(245,166,35,0.15) 0%, transparent 100%)' }} />

        <div className="relative z-10 flex flex-col items-center gap-4">
          <div className={cn(
            "w-20 h-20 rounded-3xl flex items-center justify-center",
            pass.premium
              ? "shadow-[0_0_40px_rgba(245,166,35,0.4)]"
              : ""
          )}
            style={{
              background: pass.premium
                ? 'linear-gradient(135deg, #F5A623, #B06B08)'
                : 'rgba(255,255,255,0.05)',
              border: `1px solid ${pass.premium ? 'rgba(245,166,35,0.5)' : 'rgba(255,255,255,0.08)'}`,
            }}>
            {pass.premium
              ? <Crown className="h-10 w-10 text-[#080C18]" />
              : <Ticket className="h-10 w-10 text-white/60" />
            }
          </div>

          <div className="text-center">
            <h1 className="font-display text-3xl font-bold text-white uppercase">Battle Pass</h1>
            <p className="text-sm text-white/50 mt-2 max-w-[260px] leading-relaxed">
              Выполняйте боевые задачи и получайте рубли для турниров
            </p>
          </div>

          {!pass.premium && (
            <button
              onClick={handleBuyPass}
              disabled={buyPass.isPending}
              className="mt-2 flex items-center gap-2 px-8 h-14 rounded-full font-bold text-[#080C18] uppercase tracking-wider transition-all active:scale-[0.97] disabled:opacity-50"
              style={{
                background: 'linear-gradient(135deg, #F5A623, #E38A0E)',
                boxShadow: '0 12px 40px -8px rgba(245,166,35,0.5)',
              }}
            >
              {buyPass.isPending
                ? <Loader2 className="h-5 w-5 animate-spin" />
                : <>КУПИТЬ ПРЕМИУМ ЗА {pass.price} ₽</>
              }
            </button>
          )}

          {pass.premium && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase"
              style={{ background: 'rgba(245,166,35,0.1)', color: '#F5A623', border: '1px solid rgba(245,166,35,0.25)' }}>
              <Crown className="h-3.5 w-3.5" /> Премиум активен
            </div>
          )}
        </div>
      </div>

      <div className="px-4 py-8 space-y-8 max-w-2xl mx-auto w-full">
        <TaskList title="Базовые задачи" icon={<Crosshair className="h-4 w-4" />} tasks={freeTasks} onClaim={handleClaim} isPending={claimTask.isPending} />

        <div className="relative">
          {!pass.premium && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-3xl"
              style={{ background: 'rgba(8,12,24,0.75)', backdropFilter: 'blur(4px)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
                style={{ background: 'rgba(245,166,35,0.1)', border: '1px solid rgba(245,166,35,0.2)' }}>
                <Lock className="h-6 w-6" style={{ color: '#F5A623' }} />
              </div>
              <p className="font-bold text-sm text-white">Требуется премиум пропуск</p>
            </div>
          )}
          <TaskList
            title="Элитные задачи" icon={<Medal className="h-4 w-4" />}
            tasks={premiumTasks} onClaim={handleClaim} isPending={claimTask.isPending}
            premium className={!pass.premium ? "opacity-30 pointer-events-none" : ""}
          />
        </div>
      </div>
    </div>
  );
}

function TaskList({ title, icon, tasks, onClaim, isPending, premium, className }: {
  title: string; icon?: React.ReactNode; tasks: any[];
  onClaim: (id: number) => void; isPending: boolean; premium?: boolean; className?: string
}) {
  if (tasks.length === 0) return null;

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center gap-2.5">
        <div className="w-0.5 h-4 rounded-full flex-shrink-0"
          style={{ background: premium ? '#F5A623' : 'rgba(255,255,255,0.3)', boxShadow: premium ? '0 0 8px rgba(245,166,35,0.8)' : 'none' }} />
        <h2 className={cn("text-xs font-bold tracking-[0.18em] uppercase flex items-center gap-1.5", premium ? "text-[#F5A623]" : "text-white/60")}>
          {icon} {title}
        </h2>
      </div>

      <div className="grid gap-2">
        {tasks.map(task => {
          const progressPct = Math.min(100, (task.progress / task.goal) * 100);
          const canClaim = task.progress >= task.goal && !task.claimed && !task.locked;

          return (
            <div key={task.id}
              className="flex flex-col gap-3 p-4 rounded-2xl transition-colors"
              style={{
                background: canClaim ? 'rgba(245,166,35,0.07)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${canClaim ? 'rgba(245,166,35,0.25)' : 'rgba(255,255,255,0.05)'}`,
                opacity: task.claimed ? 0.5 : 1,
              }}
            >
              <div className="flex justify-between items-start">
                <div className="space-y-1 pr-4">
                  <h3 className="font-semibold text-sm text-white leading-tight">{task.title}</h3>
                  <p className="text-xs font-mono text-white/35">{task.progress} / {task.goal}</p>
                </div>
                <div className="flex-shrink-0 text-sm font-bold px-2.5 py-1 rounded-lg"
                  style={{ background: 'rgba(245,166,35,0.1)', color: '#F5A623', border: '1px solid rgba(245,166,35,0.15)' }}>
                  +{task.rewardCoins} ₽
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-1.5 flex-1 rounded-full overflow-hidden"
                  style={{ background: 'rgba(255,255,255,0.06)' }}>
                  <div
                    className="h-full rounded-full transition-all duration-1000"
                    style={{
                      width: `${progressPct}%`,
                      background: task.claimed
                        ? 'rgba(255,255,255,0.2)'
                        : 'linear-gradient(90deg, #F5A623, #FFD572)',
                    }}
                  />
                </div>

                {canClaim ? (
                  <button
                    onClick={() => onClaim(task.id)}
                    disabled={isPending}
                    className="flex-shrink-0 h-8 px-4 rounded-full text-xs font-bold uppercase text-[#080C18] transition-all active:scale-95 disabled:opacity-50"
                    style={{ background: 'linear-gradient(135deg, #F5A623, #E38A0E)', boxShadow: '0 4px 12px rgba(245,166,35,0.3)' }}
                  >
                    Забрать
                  </button>
                ) : (
                  <div className="flex-shrink-0 h-8 w-8 flex items-center justify-center rounded-full"
                    style={{ background: 'rgba(255,255,255,0.05)' }}>
                    {task.claimed
                      ? <Check className="h-4 w-4 text-white/50" />
                      : <Gift className="h-4 w-4 text-white/25" />
                    }
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
