"use client"

import { useState, useMemo } from "react"
import { useEvents } from "@/context/events-context"
import { useParticipants } from "@/context/participants-context"
import type { Participant } from "@/types"
import { ParticipantFormDialog } from "@/components/participant-form-dialog"
import { TransferDialog } from "@/components/transfer-dialog"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Search,
  Users,
  ArrowRightLeft,
  CheckCircle2,
  XCircle,
  Plus,
  Pencil,
  Trash2,
  X,
  SlidersHorizontal,
  CalendarDays,
} from "lucide-react"
import { toast } from "sonner"
import { format } from "date-fns"

function ParticipantsSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <Card key={i}>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <Skeleton className="h-9 w-9 rounded-full shrink-0" />
              <div className="flex-1 flex flex-col gap-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-28" />
              </div>
              <Skeleton className="h-6 w-20" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export default function ParticipantsPage() {
  const { events } = useEvents()
  const {
    participants,
    loading,
    createParticipant: ctxCreateParticipant,
    updateParticipant: ctxUpdateParticipant,
    deleteParticipant: ctxDeleteParticipant,
    transferParticipant: ctxTransferParticipant,
    toggleCheckIn: ctxToggleCheckIn,
  } = useParticipants()

  const [searchTerm, setSearchTerm] = useState("")
  const [eventFilter, setEventFilter] = useState<string>("todos")
  const [checkinFilter, setCheckinFilter] = useState<string>("todos")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingParticipant, setEditingParticipant] = useState<Participant | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Participant | null>(null)
  const [transferTarget, setTransferTarget] = useState<Participant | null>(null)

  // evita spam de clique no toggle
  const [togglingIds, setTogglingIds] = useState<Set<string>>(new Set())

  const uniqueEventNames = useMemo(() => {
    const names = new Set(participants.map((p) => p.eventName))
    return Array.from(names).sort()
  }, [participants])

  const activeFilterCount = useMemo(() => {
    let count = 0
    if (eventFilter !== "todos") count++
    if (checkinFilter !== "todos") count++
    return count
  }, [eventFilter, checkinFilter])

  function clearAllFilters() {
    setSearchTerm("")
    setEventFilter("todos")
    setCheckinFilter("todos")
  }

  const filtered = participants.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchEvent = eventFilter === "todos" || p.eventName === eventFilter
    const matchCheckin =
      checkinFilter === "todos" ||
      (checkinFilter === "checkin" && p.checkedIn) ||
      (checkinFilter === "pendente" && !p.checkedIn)

    return matchSearch && matchEvent && matchCheckin
  })

  async function handleCreate(data: { name: string; email: string; eventId: string; ticketType: string }) {
    await ctxCreateParticipant(data)
    toast.success("Participante cadastrado com sucesso!")
  }

  async function handleUpdate(data: { name: string; email: string; eventId: string; ticketType: string }) {
    if (!editingParticipant) return
    await ctxUpdateParticipant(editingParticipant.id, {
      name: data.name,
      email: data.email,
      ticketType: data.ticketType,
    })
    toast.success("Participante atualizado com sucesso!")
    setEditingParticipant(null)
  }

  async function handleDelete() {
    if (!deleteTarget) return
    await ctxDeleteParticipant(deleteTarget.id)
    toast.success("Participante removido com sucesso!")
    setDeleteTarget(null)
  }

  async function handleTransfer(participantId: string, newEventId: string) {
    await ctxTransferParticipant(participantId, newEventId)
    toast.success("Participante transferido com sucesso!")
  }

  async function handleToggleCheckIn(participant: Participant) {
    if (togglingIds.has(participant.id)) return

    setTogglingIds((prev) => {
      const next = new Set(prev)
      next.add(participant.id)
      return next
    })

    try {
      await ctxToggleCheckIn(participant.id)
      toast.success(participant.checkedIn ? "Check-in desfeito!" : "Check-in realizado!")
    } catch {
      toast.error("Erro ao atualizar check-in.")
    } finally {
      setTogglingIds((prev) => {
        const next = new Set(prev)
        next.delete(participant.id)
        return next
      })
    }
  }

  function openCreate() {
    setEditingParticipant(null)
    setDialogOpen(true)
  }

  function openEdit(participant: Participant) {
    setEditingParticipant(participant)
    setDialogOpen(true)
  }

  return (
    <section aria-label="Gestão de Participantes" className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Participantes</h1>
          <p className="text-sm text-muted-foreground mt-1">Gerencie os participantes dos seus eventos.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Participante
        </Button>
      </header>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-3">
            {/* Row 1: Search */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nome ou e-mail..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                  aria-label="Buscar participantes por nome ou e-mail"
                />
              </div>
            </div>

            {/* Row 2: Event + Check-in + Clear */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Select value={eventFilter} onValueChange={setEventFilter}>
                <SelectTrigger className="w-full sm:w-55" aria-label="Filtrar por evento">
                  <CalendarDays className="mr-2 h-4 w-4 text-muted-foreground shrink-0" />
                  <SelectValue placeholder="Evento" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os eventos</SelectItem>
                  {uniqueEventNames.map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={checkinFilter} onValueChange={setCheckinFilter}>
                <SelectTrigger className="w-full sm:w-45" aria-label="Filtrar por check-in">
                  <SelectValue placeholder="Check-in" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os status</SelectItem>
                  <SelectItem value="checkin">Check-in feito</SelectItem>
                  <SelectItem value="pendente">Pendente</SelectItem>
                </SelectContent>
              </Select>

              {activeFilterCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearAllFilters}
                  className="text-muted-foreground hover:text-foreground shrink-0"
                >
                  <X className="mr-1 h-4 w-4" />
                  Limpar filtros
                  <Badge variant="secondary" className="ml-1.5 px-1.5 py-0 text-xs">
                    {activeFilterCount}
                  </Badge>
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results count */}
      {!loading && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <SlidersHorizontal className="h-4 w-4" />
          <span>
            {filtered.length === participants.length
              ? `${participants.length} participante${participants.length !== 1 ? "s" : ""}`
              : `${filtered.length} de ${participants.length} participante${participants.length !== 1 ? "s" : ""}`}
          </span>
        </div>
      )}

      {/* Content */}
      {loading ? (
        <ParticipantsSkeleton />
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Users className="h-12 w-12 text-muted-foreground/30 mb-4" />
            <p className="text-sm font-medium text-muted-foreground">Nenhum participante encontrado.</p>
            <p className="text-xs text-muted-foreground/70 mt-1">
              {searchTerm || eventFilter !== "todos" || checkinFilter !== "todos"
                ? "Tente ajustar os filtros."
                : "Cadastre participantes para começar."}
            </p>
            {(searchTerm || eventFilter !== "todos" || checkinFilter !== "todos") && (
              <Button variant="outline" size="sm" className="mt-3" onClick={clearAllFilters}>
                <X className="mr-1 h-3 w-3" />
                Limpar filtros
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block">
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Participante</TableHead>
                    <TableHead>Evento</TableHead>
                    <TableHead>Ingresso</TableHead>
                    <TableHead>Check-in</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                            {p.name.charAt(0)}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-medium text-foreground">{p.name}</span>
                            <span className="text-xs text-muted-foreground">{p.email}</span>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="text-sm text-muted-foreground">{p.eventName}</TableCell>

                      <TableCell>
                        <Badge variant="secondary">{p.ticketType}</Badge>
                      </TableCell>

                      <TableCell>
                        {p.checkedIn ? (
                          <div className="flex items-center gap-1.5">
                            <CheckCircle2 className="h-4 w-4 text-chart-2" />
                            <div className="flex flex-col">
                              <span className="text-xs font-medium text-chart-2">Realizado</span>
                              {p.checkInTime && (
                                <span className="text-xs text-muted-foreground">
                                  {format(new Date(p.checkInTime), "dd/MM HH:mm")}
                                </span>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <XCircle className="h-4 w-4 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">Pendente</span>
                          </div>
                        )}
                      </TableCell>

                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {/* Toggle check-in */}
                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={togglingIds.has(p.id)}
                            onClick={() => handleToggleCheckIn(p)}
                            aria-label={p.checkedIn ? `Desfazer check-in de ${p.name}` : `Fazer check-in de ${p.name}`}
                            title={p.checkedIn ? "Desfazer check-in" : "Fazer check-in"}
                          >
                            {p.checkedIn ? (
                              <XCircle className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              <CheckCircle2 className="h-4 w-4 text-chart-2" />
                            )}
                          </Button>

                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEdit(p)}
                            aria-label={`Editar ${p.name}`}
                            title="Editar"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>

                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setTransferTarget(p)}
                            aria-label={`Transferir ${p.name}`}
                            title="Transferir"
                          >
                            <ArrowRightLeft className="h-4 w-4" />
                          </Button>

                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteTarget(p)}
                            aria-label={`Remover ${p.name}`}
                            title="Remover"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </div>

          {/* Mobile Cards */}
          <div className="flex flex-col gap-3 md:hidden">
            {filtered.map((p) => (
              <Card key={p.id}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                      {p.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.email}</p>

                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <Badge variant="secondary" className="text-xs">
                          {p.eventName}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {p.ticketType}
                        </Badge>
                        {p.checkedIn ? (
                          <Badge className="bg-chart-2/10 text-chart-2 border-chart-2/20 text-xs" variant="outline">
                            Check-in OK
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs text-muted-foreground">
                            Pendente
                          </Badge>
                        )}
                      </div>

                      {p.checkedIn && p.checkInTime && (
                        <p className="text-xs text-muted-foreground mt-2">
                          Check-in: {format(new Date(p.checkInTime), "dd/MM HH:mm")}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-1 mt-3 pt-3 border-t border-border">
                    {/* Toggle check-in */}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      disabled={togglingIds.has(p.id)}
                      onClick={() => handleToggleCheckIn(p)}
                      aria-label={p.checkedIn ? `Desfazer check-in de ${p.name}` : `Fazer check-in de ${p.name}`}
                      title={p.checkedIn ? "Desfazer check-in" : "Fazer check-in"}
                    >
                      {p.checkedIn ? (
                        <XCircle className="h-3.5 w-3.5 text-muted-foreground" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5 text-chart-2" />
                      )}
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => openEdit(p)}
                      aria-label={`Editar ${p.name}`}
                      title="Editar"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setTransferTarget(p)}
                      aria-label={`Transferir ${p.name}`}
                      title="Transferir"
                    >
                      <ArrowRightLeft className="h-3.5 w-3.5" />
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => setDeleteTarget(p)}
                      aria-label={`Remover ${p.name}`}
                      title="Remover"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Create/Edit Dialog */}
      <ParticipantFormDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) setEditingParticipant(null)
        }}
        participant={editingParticipant}
        events={events}
        onSubmit={editingParticipant ? handleUpdate : handleCreate}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover participante</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover <strong>{deleteTarget?.name}</strong> do evento{" "}
              <strong>{deleteTarget?.eventName}</strong>? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Transfer Dialog */}
      <TransferDialog
        open={!!transferTarget}
        onOpenChange={(open) => !open && setTransferTarget(null)}
        participant={transferTarget}
        events={events}
        onTransfer={handleTransfer}
      />
    </section>
  )
}