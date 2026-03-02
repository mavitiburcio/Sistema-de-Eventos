"use client"

import { useState, useMemo } from "react"
import { useEvents } from "@/context/events-context"
import type { Event, EventFormData } from "@/types"
import { EventFormDialog } from "@/components/event-form-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  MapPin,
  Calendar,
  Users,
  CalendarDays,
  X,
  SlidersHorizontal,
} from "lucide-react"
import { toast } from "sonner"
import { format, isWithinInterval, startOfDay, endOfDay } from "date-fns"
import { ptBR } from "date-fns/locale"
import type { DateRange } from "react-day-picker"

const statusConfig: Record<Event["status"], { label: string; className: string }> = {
  ativo: { label: "Ativo", className: "bg-chart-2/10 text-chart-2 border-chart-2/20" },
  encerrado: { label: "Encerrado", className: "bg-muted text-muted-foreground border-border" },
  cancelado: { label: "Cancelado", className: "bg-destructive/10 text-destructive border-destructive/20" },
  rascunho: { label: "Rascunho", className: "bg-chart-5/10 text-chart-5 border-chart-5/20" },
}

function EventsSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i}>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <Skeleton className="h-10 w-10 rounded-lg shrink-0" />
              <div className="flex-1 flex flex-col gap-2">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-32" />
              </div>
              <Skeleton className="h-6 w-16" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export default function EventsPage() {
  const {
    events,
    loading,
    createEvent: ctxCreateEvent,
    updateEvent: ctxUpdateEvent,
    deleteEvent: ctxDeleteEvent,
  } = useEvents()
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("todos")
  const [locationFilter, setLocationFilter] = useState<string>("todos")
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<Event | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Event | null>(null)

  const uniqueLocations = useMemo(() => {
    const locations = new Set(events.map((e) => e.location))
    return Array.from(locations).sort()
  }, [events])

  const activeFilterCount = useMemo(() => {
    let count = 0
    if (statusFilter !== "todos") count++
    if (locationFilter !== "todos") count++
    if (dateRange?.from) count++
    return count
  }, [statusFilter, locationFilter, dateRange])

  function clearAllFilters() {
    setSearchTerm("")
    setStatusFilter("todos")
    setLocationFilter("todos")
    setDateRange(undefined)
  }

  const filteredEvents = events.filter((event) => {
    const matchesSearch = event.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.location.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "todos" || event.status === statusFilter
    const matchesLocation = locationFilter === "todos" || event.location === locationFilter

    let matchesDate = true
    if (dateRange?.from) {
      const eventDate = new Date(event.date)
      if (dateRange.to) {
        matchesDate = isWithinInterval(eventDate, {
          start: startOfDay(dateRange.from),
          end: endOfDay(dateRange.to),
        })
      } else {
        matchesDate =
          eventDate >= startOfDay(dateRange.from) &&
          eventDate <= endOfDay(dateRange.from)
      }
    }

    return matchesSearch && matchesStatus && matchesLocation && matchesDate
  })

  async function handleCreate(data: EventFormData) {
    await ctxCreateEvent(data)
    toast.success("Evento criado com sucesso!")
  }

  async function handleUpdate(data: EventFormData) {
    if (!editingEvent) return
    await ctxUpdateEvent(editingEvent.id, data)
    toast.success("Evento atualizado com sucesso!")
    setEditingEvent(null)
  }

  async function handleDelete() {
    if (!deleteTarget) return
    await ctxDeleteEvent(deleteTarget.id)
    toast.success("Evento excluído com sucesso!")
    setDeleteTarget(null)
  }

  function openCreate() {
    setEditingEvent(null)
    setDialogOpen(true)
  }

  function openEdit(event: Event) {
    setEditingEvent(event)
    setDialogOpen(true)
  }

  return (
    <section aria-label="Gestão de Eventos" className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Eventos</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gerencie todos os seus eventos.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Evento
        </Button>
      </header>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-3">
            {/* Row 1: Search + Status */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nome ou local..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                  aria-label="Buscar eventos por nome ou local"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[160px]" aria-label="Filtrar por status">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os status</SelectItem>
                  <SelectItem value="ativo">Ativo</SelectItem>
                  <SelectItem value="encerrado">Encerrado</SelectItem>
                  <SelectItem value="cancelado">Cancelado</SelectItem>
                  <SelectItem value="rascunho">Rascunho</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Row 2: Location + Period + Clear */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Select value={locationFilter} onValueChange={setLocationFilter}>
                <SelectTrigger className="w-full sm:w-[220px]" aria-label="Filtrar por local">
                  <MapPin className="mr-2 h-4 w-4 text-muted-foreground shrink-0" />
                  <SelectValue placeholder="Local" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os locais</SelectItem>
                  {uniqueLocations.map((loc) => (
                    <SelectItem key={loc} value={loc}>
                      {loc}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={`w-full sm:w-auto justify-start text-left font-normal ${
                      !dateRange?.from ? "text-muted-foreground" : ""
                    }`}
                    aria-label="Filtrar por período"
                  >
                    <Calendar className="mr-2 h-4 w-4 shrink-0" />
                    {dateRange?.from ? (
                      dateRange.to ? (
                        <>
                          {format(dateRange.from, "dd/MM/yyyy")} -{" "}
                          {format(dateRange.to, "dd/MM/yyyy")}
                        </>
                      ) : (
                        format(dateRange.from, "dd/MM/yyyy")
                      )
                    ) : (
                      "Selecionar período"
                    )}
                    {dateRange?.from && (
                      <span
                        role="button"
                        tabIndex={0}
                        aria-label="Limpar período"
                        className="ml-auto hover:bg-muted rounded-full p-0.5"
                        onClick={(e) => {
                          e.stopPropagation()
                          setDateRange(undefined)
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.stopPropagation()
                            setDateRange(undefined)
                          }
                        }}
                      >
                        <X className="h-3 w-3" />
                      </span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="range"
                    selected={dateRange}
                    onSelect={setDateRange}
                    numberOfMonths={2}
                    locale={ptBR}
                  />
                </PopoverContent>
              </Popover>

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
            {filteredEvents.length === events.length
              ? `${events.length} evento${events.length !== 1 ? "s" : ""}`
              : `${filteredEvents.length} de ${events.length} evento${events.length !== 1 ? "s" : ""}`}
          </span>
        </div>
      )}

      {/* Table (Desktop) */}
      {loading ? (
        <EventsSkeleton />
      ) : filteredEvents.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <CalendarDays className="h-12 w-12 text-muted-foreground/30 mb-4" />
            <p className="text-sm font-medium text-muted-foreground">Nenhum evento encontrado.</p>
            <p className="text-xs text-muted-foreground/70 mt-1">
              {searchTerm || statusFilter !== "todos" || locationFilter !== "todos" || dateRange?.from
                ? "Tente ajustar os filtros."
                : "Crie um novo evento para começar."}
            </p>
            {(searchTerm || statusFilter !== "todos" || locationFilter !== "todos" || dateRange?.from) && (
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
                    <TableHead>Evento</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead>Local</TableHead>
                    <TableHead>Inscritos</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEvents.map((event) => {
                    const status = statusConfig[event.status]
                    return (
                      <TableRow key={event.id}>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium text-foreground">{event.name}</span>
                            <span className="text-xs text-muted-foreground line-clamp-1">
                              {event.description}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                          {format(new Date(event.date), "dd MMM yyyy, HH:mm", { locale: ptBR })}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{event.location}</TableCell>
                        <TableCell>
                          <span className="text-sm text-foreground font-medium">{event.registeredCount}</span>
                          <span className="text-xs text-muted-foreground">/{event.capacity}</span>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={status.className}>
                            {status.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button variant="ghost" size="icon" onClick={() => openEdit(event)} aria-label={`Editar ${event.name}`}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(event)} aria-label={`Excluir ${event.name}`}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </Card>
          </div>

          {/* Mobile Cards */}
          <div className="flex flex-col gap-3 md:hidden">
            {filteredEvents.map((event) => {
              const status = statusConfig[event.status]
              return (
                <Card key={event.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-sm font-semibold text-foreground truncate">{event.name}</h3>
                          <Badge variant="outline" className={status.className + " shrink-0"}>
                            {status.label}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                          {event.description}
                        </p>
                        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {format(new Date(event.date), "dd/MM/yyyy HH:mm")}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {event.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {event.registeredCount}/{event.capacity}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-end gap-1 mt-3 pt-3 border-t border-border">
                      <Button variant="ghost" size="sm" onClick={() => openEdit(event)}>
                        <Pencil className="mr-1 h-3 w-3" />
                        Editar
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(event)} className="text-destructive hover:text-destructive">
                        <Trash2 className="mr-1 h-3 w-3" />
                        Excluir
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </>
      )}

      {/* Create/Edit Dialog */}
      <EventFormDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) setEditingEvent(null)
        }}
        event={editingEvent}
        onSubmit={editingEvent ? handleUpdate : handleCreate}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir evento</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir <strong>{deleteTarget?.name}</strong>? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
