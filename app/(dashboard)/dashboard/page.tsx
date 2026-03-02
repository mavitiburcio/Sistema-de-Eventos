"use client"

import { useEffect, useState, useMemo } from "react"
import { fetchRecentActivities } from "@/services/api"
import { useEvents } from "@/context/events-context"
import { useParticipants } from "@/context/participants-context"
import type { RecentActivity } from "@/types"
import { StatCard } from "@/components/stat-card"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import {
  CalendarDays,
  Users,
  ScanLine,
  Zap,
  Clock,
} from "lucide-react"

function StatsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i}>
          <CardContent className="p-6">
            <Skeleton className="h-4 w-24 mb-3" />
            <Skeleton className="h-9 w-16" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function ActivitiesSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="h-9 w-9 rounded-full shrink-0" />
          <div className="flex-1 flex flex-col gap-1">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-32" />
          </div>
          <Skeleton className="h-3 w-20" />
        </div>
      ))}
    </div>
  )
}

function formatRelativeTime(timestamp: string): string {
  const diff = Date.now() - new Date(timestamp).getTime()
  const minutes = Math.floor(diff / 60000)
  if (minutes < 60) return `${minutes}min atrás`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h atrás`
  const days = Math.floor(hours / 24)
  return `${days}d atrás`
}

export default function DashboardPage() {
  const { events, loading: loadingEvents } = useEvents()
  const { participants, loading: loadingParticipants } = useParticipants()
  const [activities, setActivities] = useState<RecentActivity[]>([])
  const [loadingActivities, setLoadingActivities] = useState(true)

  const loadingStats = loadingEvents || loadingParticipants

  const stats = useMemo(() => {
    if (loadingStats) return null
    return {
      totalEvents: events.length,
      totalParticipants: participants.length,
      checkedIn: participants.filter((p) => p.checkedIn).length,
      activeEvents: events.filter((e) => e.status === "ativo").length,
    }
  }, [events, participants, loadingStats])

  useEffect(() => {
    fetchRecentActivities().then((data) => {
      setActivities(data)
      setLoadingActivities(false)
    })
  }, [])

  return (
    <section aria-label="Dashboard" className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Visão geral dos seus eventos e atividades recentes.
        </p>
      </header>

      {/* Stats */}
      {loadingStats ? (
        <StatsSkeleton />
      ) : stats ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total de Eventos"
            value={stats.totalEvents}
            icon={CalendarDays}
            description="Todos os eventos cadastrados"
            iconClassName="bg-primary/10 text-primary"
          />
          <StatCard
            title="Participantes"
            value={stats.totalParticipants}
            icon={Users}
            description="Em todos os eventos"
            iconClassName="bg-chart-2/10 text-chart-2"
          />
          <StatCard
            title="Check-ins Realizados"
            value={stats.checkedIn}
            icon={ScanLine}
            description={`${stats.totalParticipants > 0 ? Math.round((stats.checkedIn / stats.totalParticipants) * 100) : 0}% dos participantes`}
            iconClassName="bg-chart-3/10 text-chart-3"
          />
          <StatCard
            title="Eventos Ativos"
            value={stats.activeEvents}
            icon={Zap}
            description="Eventos em andamento"
            iconClassName="bg-chart-5/10 text-chart-5"
          />
        </div>
      ) : null}

      {/* Recent Activities */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-muted-foreground" />
            Atividades Recentes
          </CardTitle>
          <CardDescription>Últimos check-ins e ações no sistema</CardDescription>
        </CardHeader>
        <CardContent>
          {loadingActivities ? (
            <ActivitiesSkeleton />
          ) : activities.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Clock className="h-10 w-10 text-muted-foreground/40 mb-3" />
              <p className="text-sm text-muted-foreground">Nenhuma atividade recente.</p>
            </div>
          ) : (
            <ul role="list" className="flex flex-col gap-3">
              {activities.map((activity) => (
                <li
                  key={activity.id}
                  className="
                    flex flex-col gap-3 rounded-lg p-3
                    transition-colors hover:bg-secondary/50
                    sm:flex-row sm:items-center sm:justify-between
                  "
                >
                  {/* Esquerda: avatar + textos */}
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                      {activity.participantName.charAt(0)}
                    </div>

                    <div className="min-w-0 text-left">
                      <p className="text-sm font-medium text-foreground truncate">
                        {activity.participantName}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {activity.eventName}
                      </p>

                      {/* Badge no mobile (alinhado à esquerda) */}
                      <div className="mt-2 sm:hidden">
                        <Badge variant="secondary" className="text-xs">
                          {activity.action}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Direita: badge + tempo (desktop) */}
                  <div className="hidden sm:flex sm:flex-col sm:items-end sm:gap-1 sm:shrink-0">
                    <Badge variant="secondary" className="text-xs">
                      {activity.action}
                    </Badge>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {formatRelativeTime(activity.timestamp)}
                    </span>
                  </div>

                  {/* Tempo no mobile (alinhado à esquerda) */}
                  <span className="sm:hidden text-xs text-muted-foreground">
                    {formatRelativeTime(activity.timestamp)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </section>
  )
}
