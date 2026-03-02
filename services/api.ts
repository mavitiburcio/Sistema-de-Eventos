// ==========================================
// Mock API Service Layer (persistente com localStorage)
// ==========================================

import type {
  User,
  Event,
  Participant,
  CheckInRule,
  RecentActivity,
  EventFormData,
} from "@/types"

// --- Helpers ---
function delay(ms: number = 600): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 11)
}

// --- Mock Data (Defaults) ---
const MOCK_USER: User = {
  id: "usr_001",
  name: "Carlos Oliveira",
  email: "admin@eventos.com",
  role: "organizer",
}

const MOCK_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mock-jwt-token"

const DEFAULT_EVENTS: Event[] = [
  {
    id: "evt_001",
    name: "Tech Summit 2026",
    description:
      "Conferência anual de tecnologia com os principais líderes do setor.",
    date: "2026-04-15T09:00:00",
    location: "Centro de Convenções SP",
    status: "ativo",
    capacity: 500,
    registeredCount: 342,
    createdAt: "2026-01-10T10:00:00",
  },
  {
    id: "evt_002",
    name: "Workshop React Avançado",
    description:
      "Workshop prático sobre padrões avançados em React e TypeScript.",
    date: "2026-03-20T14:00:00",
    location: "Hub Inovação RJ",
    status: "ativo",
    capacity: 80,
    registeredCount: 67,
    createdAt: "2026-01-15T08:00:00",
  },
  {
    id: "evt_003",
    name: "Meetup UX Design",
    description:
      "Encontro mensal sobre tendências em UX e Design de Interfaces.",
    date: "2026-02-10T19:00:00",
    location: "Coworking Criativo BH",
    status: "encerrado",
    capacity: 120,
    registeredCount: 115,
    createdAt: "2026-01-05T12:00:00",
  },
  {
    id: "evt_004",
    name: "Hackathon IA 2026",
    description:
      "Competição de 48h focada em soluções com inteligência artificial.",
    date: "2026-05-01T08:00:00",
    location: "Campus Tecnológico Curitiba",
    status: "rascunho",
    capacity: 200,
    registeredCount: 0,
    createdAt: "2026-02-01T09:00:00",
  },
  {
    id: "evt_005",
    name: "Conferência DevOps",
    description: "Tudo sobre automação, CI/CD e cultura DevOps.",
    date: "2026-01-25T10:00:00",
    location: "Auditório Principal POA",
    status: "cancelado",
    capacity: 300,
    registeredCount: 89,
    createdAt: "2025-12-20T14:00:00",
  },
]

const DEFAULT_PARTICIPANTS: Participant[] = [
  {
    id: "p_001",
    name: "Ana Silva",
    email: "ana@email.com",
    eventId: "evt_001",
    eventName: "Tech Summit 2026",
    checkedIn: true,
    checkInTime: "2026-04-15T08:45:00",
    ticketType: "VIP",
  },
  {
    id: "p_002",
    name: "Bruno Costa",
    email: "bruno@email.com",
    eventId: "evt_001",
    eventName: "Tech Summit 2026",
    checkedIn: false,
    ticketType: "Standard",
  },
  {
    id: "p_003",
    name: "Carla Mendes",
    email: "carla@email.com",
    eventId: "evt_002",
    eventName: "Workshop React Avançado",
    checkedIn: true,
    checkInTime: "2026-03-20T13:50:00",
    ticketType: "Standard",
  },
  {
    id: "p_004",
    name: "Diego Ferreira",
    email: "diego@email.com",
    eventId: "evt_001",
    eventName: "Tech Summit 2026",
    checkedIn: true,
    checkInTime: "2026-04-15T09:02:00",
    ticketType: "Standard",
  },
  {
    id: "p_005",
    name: "Elena Rocha",
    email: "elena@email.com",
    eventId: "evt_002",
    eventName: "Workshop React Avançado",
    checkedIn: false,
    ticketType: "VIP",
  },
  {
    id: "p_006",
    name: "Felipe Santos",
    email: "felipe@email.com",
    eventId: "evt_003",
    eventName: "Meetup UX Design",
    checkedIn: true,
    checkInTime: "2026-02-10T18:55:00",
    ticketType: "Standard",
  },
  {
    id: "p_007",
    name: "Gabriela Lima",
    email: "gabi@email.com",
    eventId: "evt_001",
    eventName: "Tech Summit 2026",
    checkedIn: false,
    ticketType: "VIP",
  },
  {
    id: "p_008",
    name: "Henrique Alves",
    email: "henrique@email.com",
    eventId: "evt_003",
    eventName: "Meetup UX Design",
    checkedIn: true,
    checkInTime: "2026-02-10T19:10:00",
    ticketType: "Standard",
  },
]

const DEFAULT_CHECKIN_RULES: CheckInRule[] = [
  {
    id: "regra_001",
    nome: "QR Code Padrão",
    tipo: "qr_code",
    minutosAntes: 30,
    minutosDepois: 15,
    ehObrigatoria: true,
    estaAtiva: true,
  },
  {
    id: "regra_002",
    nome: "Documento com Foto",
    tipo: "documento",
    minutosAntes: 60,
    minutosDepois: 30,
    ehObrigatoria: false,
    estaAtiva: true,
  },
  {
    id: "regra_003",
    nome: "Biometria Facial",
    tipo: "biometria",
    minutosAntes: 15,
    minutosDepois: 10,
    ehObrigatoria: false,
    estaAtiva: false,
  },
]

const DEFAULT_ACTIVITIES: RecentActivity[] = [
  {
    id: "act_001",
    participantName: "Ana Silva",
    eventName: "Tech Summit 2026",
    action: "Check-in realizado",
    timestamp: "2026-02-28T08:45:00",
  },
  {
    id: "act_002",
    participantName: "Diego Ferreira",
    eventName: "Tech Summit 2026",
    action: "Check-in realizado",
    timestamp: "2026-02-28T09:02:00",
  },
  {
    id: "act_003",
    participantName: "Carla Mendes",
    eventName: "Workshop React Avançado",
    action: "Check-in realizado",
    timestamp: "2026-02-28T13:50:00",
  },
  {
    id: "act_004",
    participantName: "Felipe Santos",
    eventName: "Meetup UX Design",
    action: "Inscrição confirmada",
    timestamp: "2026-02-27T14:30:00",
  },
  {
    id: "act_005",
    participantName: "Gabriela Lima",
    eventName: "Tech Summit 2026",
    action: "Inscrição confirmada",
    timestamp: "2026-02-27T11:15:00",
  },
]

// ==========================================
// Persistência (localStorage) com fallback p/ Jest/SSR
// ==========================================

const LS_KEYS = {
  events: "fade_events_v1",
  participants: "fade_participants_v1",
  checkinRulesByEvent: "fade_checkin_rules_by_event_v1",
  activities: "fade_activities_v1",
} as const

type StoreShape = {
  events: Event[]
  participants: Participant[]
  checkinRulesByEvent: Record<string, CheckInRule[]>
  activities: RecentActivity[]
}

// fallback em memória (para SSR/Jest)
let memoryStore: StoreShape = {
  events: [...DEFAULT_EVENTS],
  participants: [...DEFAULT_PARTICIPANTS],
  checkinRulesByEvent: {},
  activities: [...DEFAULT_ACTIVITIES],
}

function hasLocalStorage(): boolean {
  try {
    return typeof window !== "undefined" && !!window.localStorage
  } catch {
    return false
  }
}

function readJSON<T>(key: string): T | null {
  if (!hasLocalStorage()) return null
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return null
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

function writeJSON<T>(key: string, value: T): void {
  if (!hasLocalStorage()) return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore
  }
}

function persistStore(): void {
  writeJSON(LS_KEYS.events, memoryStore.events)
  writeJSON(LS_KEYS.participants, memoryStore.participants)
  writeJSON(LS_KEYS.checkinRulesByEvent, memoryStore.checkinRulesByEvent)
  writeJSON(LS_KEYS.activities, memoryStore.activities)

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("fade:store-updated"))
  }
}

// --- contagem sempre consistente ---
function syncRegisteredCounts(nextParticipants?: Participant[]) {
  const participants = nextParticipants ?? getParticipants()
  const counts = new Map<string, number>()

  for (const p of participants) {
    counts.set(p.eventId, (counts.get(p.eventId) ?? 0) + 1)
  }

  const updatedEvents = getEvents().map((e) => ({
    ...e,
    registeredCount: counts.get(e.id) ?? 0,
  }))

  // não chama setEvents para evitar loops de persist + evento
  memoryStore.events = updatedEvents
  persistStore()
}

function initStoreFromLocalStorage(): void {
  if (!hasLocalStorage()) return

  const storedEvents = readJSON<Event[]>(LS_KEYS.events)
  const storedParticipants = readJSON<Participant[]>(LS_KEYS.participants)
  const storedRulesByEvent = readJSON<Record<string, CheckInRule[]>>(
    LS_KEYS.checkinRulesByEvent
  )
  const storedActivities = readJSON<RecentActivity[]>(LS_KEYS.activities)

  const next: StoreShape = {
    events: storedEvents ?? [...DEFAULT_EVENTS],
    participants: storedParticipants ?? [...DEFAULT_PARTICIPANTS],
    checkinRulesByEvent: storedRulesByEvent ?? {},
    activities: storedActivities ?? [...DEFAULT_ACTIVITIES],
  }

  memoryStore = next

  // garante que registeredCount bate com participants
  syncRegisteredCounts(next.participants)

  // garante persistência inicial
  persistStore()
}

// Inicializa uma vez (no browser)
initStoreFromLocalStorage()

// Getters/Setters internos
function getEvents(): Event[] {
  return memoryStore.events
}
function setEvents(next: Event[]): void {
  memoryStore.events = next
  persistStore()
}

function incrementEventCount(eventId: string, delta: number) {
  const updatedEvents = getEvents().map((e) =>
    e.id === eventId
      ? { ...e, registeredCount: Math.max(0, (e.registeredCount ?? 0) + delta) }
      : e
  )
  setEvents(updatedEvents)
}

function getParticipants(): Participant[] {
  return memoryStore.participants
}
function setParticipants(next: Participant[]): void {
  memoryStore.participants = next
  persistStore()
}

function getCheckInRulesByEvent(): Record<string, CheckInRule[]> {
  return memoryStore.checkinRulesByEvent
}
function setCheckInRulesByEvent(next: Record<string, CheckInRule[]>): void {
  memoryStore.checkinRulesByEvent = next
  persistStore()
}

function getActivities(): RecentActivity[] {
  return memoryStore.activities
}
function setActivities(next: RecentActivity[]): void {
  memoryStore.activities = next
  persistStore()
}

// ==========================================
// Activities Logger
// ==========================================
function addActivity(input: Omit<RecentActivity, "id" | "timestamp">) {
  const entry: RecentActivity = {
    id: `act_${generateId()}`,
    timestamp: new Date().toISOString(),
    ...input,
  }
  const next = [entry, ...getActivities()].slice(0, 200)
  setActivities(next)
}

// ==========================================
// Auth Service
// ==========================================
export async function loginService(
  email: string,
  password: string
): Promise<{ user: User; token: string }> {
  await delay(800)
  if (email === "admin@eventos.com" && password === "123456") {
    return { user: MOCK_USER, token: MOCK_TOKEN }
  }
  throw new Error("Credenciais inválidas. Verifique seu e-mail e senha.")
}

// ==========================================
// Events Service
// ==========================================
export async function fetchEvents(): Promise<Event[]> {
  await delay()
  return [...getEvents()]
}

export async function fetchEventById(id: string): Promise<Event | undefined> {
  await delay(400)
  return getEvents().find((e) => e.id === id)
}

export async function createEvent(data: EventFormData): Promise<Event> {
  await delay()

  const newEvent: Event = {
    ...data,
    id: `evt_${generateId()}`,
    registeredCount: 0,
    createdAt: new Date().toISOString(),
  }

  setEvents([newEvent, ...getEvents()])

  addActivity({
    participantName: "Sistema",
    eventName: newEvent.name,
    action: "Evento criado",
  })

  return newEvent
}

export async function updateEvent(
  id: string,
  data: Partial<EventFormData>
): Promise<Event> {
  await delay()
  const events = getEvents()
  const index = events.findIndex((e) => e.id === id)
  if (index === -1) throw new Error("Evento não encontrado.")

  const before = events[index]
  const updated = { ...before, ...data }
  setEvents(events.map((e) => (e.id === id ? updated : e)))

  const statusChanged =
    typeof data.status !== "undefined" && data.status !== before.status

  addActivity({
    participantName: "Sistema",
    eventName: updated.name,
    action: statusChanged
      ? `Status do evento: ${before.status} → ${updated.status}`
      : "Evento atualizado",
  })

  return updated
}

export async function deleteEvent(id: string): Promise<void> {
  await delay()

  const ev = getEvents().find((e) => e.id === id)

  // remove participantes do evento
  const remainingParticipants = getParticipants().filter((p) => p.eventId !== id)
  setParticipants(remainingParticipants)

  // remove evento
  setEvents(getEvents().filter((e) => e.id !== id))

  // remove regras do evento
  const rulesMap = getCheckInRulesByEvent()
  if (rulesMap[id]) {
    const { [id]: _, ...rest } = rulesMap
    setCheckInRulesByEvent(rest)
  }

  // ressincroniza contagens
  syncRegisteredCounts(remainingParticipants)

  addActivity({
    participantName: "Sistema",
    eventName: ev?.name ?? "Evento",
    action: "Evento removido",
  })
}

// ==========================================
// Participants Service
// ==========================================
export async function fetchParticipants(): Promise<Participant[]> {
  await delay()
  return [...getParticipants()]
}

export async function createParticipant(data: {
  name: string
  email: string
  eventId: string
  ticketType: string
}): Promise<Participant> {
  await delay()
  const event = getEvents().find((e) => e.id === data.eventId)
  if (!event) throw new Error("Evento não encontrado.")
  if (event.status !== "ativo")
    throw new Error("Só é possível inscrever participante em eventos ativos.")

  const newParticipant: Participant = {
    id: `p_${generateId()}`,
    name: data.name,
    email: data.email,
    eventId: data.eventId,
    eventName: event.name,
    checkedIn: false,
    ticketType: data.ticketType,
  }

  setParticipants([newParticipant, ...getParticipants()])
  incrementEventCount(event.id, +1)

  addActivity({
    participantName: newParticipant.name,
    eventName: event.name,
    action: "Participante inscrito",
  })

  return newParticipant
}

export async function updateParticipant(
  id: string,
  data: { name: string; email: string; ticketType: string }
): Promise<Participant> {
  await delay()
  const participants = getParticipants()
  const index = participants.findIndex((p) => p.id === id)
  if (index === -1) throw new Error("Participante não encontrado.")

  const updated = { ...participants[index], ...data }
  setParticipants(participants.map((p) => (p.id === id ? updated : p)))

  addActivity({
    participantName: updated.name,
    eventName: updated.eventName,
    action: "Cadastro do participante atualizado",
  })

  return updated
}

export async function deleteParticipant(id: string): Promise<void> {
  await delay()
  const p = getParticipants().find((x) => x.id === id)
  setParticipants(getParticipants().filter((x) => x.id !== id))
  if (p?.eventId) incrementEventCount(p.eventId, -1)

  addActivity({
    participantName: p?.name ?? "Participante",
    eventName: p?.eventName ?? "Evento",
    action: "Participante removido",
  })
}

export async function transferParticipant(
  participantId: string,
  newEventId: string
): Promise<Participant> {
  await delay()
  const participants = getParticipants()
  const pIndex = participants.findIndex((p) => p.id === participantId)
  if (pIndex === -1) throw new Error("Participante não encontrado.")

  const newEvent = getEvents().find((e) => e.id === newEventId)
  if (!newEvent) throw new Error("Evento de destino não encontrado.")
  if (newEvent.status !== "ativo")
    throw new Error("Só é possível transferir para eventos ativos.")

  const old = participants[pIndex]
  const transferred: Participant = {
    ...old,
    eventId: newEventId,
    eventName: newEvent.name,
    checkedIn: false,
    checkInTime: undefined,
  }

  setParticipants(
    participants.map((p) => (p.id === participantId ? transferred : p))
  )

  incrementEventCount(old.eventId, -1)
  incrementEventCount(newEventId, +1)

  addActivity({
    participantName: transferred.name,
    eventName: `${old.eventName} → ${newEvent.name}`,
    action: "Participante transferido",
  })

  return transferred
}

export async function toggleParticipantCheckIn(
  participantId: string
): Promise<Participant> {
  await delay(300)

  const participants = getParticipants()
  const idx = participants.findIndex((p) => p.id === participantId)
  if (idx === -1) throw new Error("Participante não encontrado.")

  const current = participants[idx]
  const nextCheckedIn = !current.checkedIn

  const updated: Participant = {
    ...current,
    checkedIn: nextCheckedIn,
    checkInTime: nextCheckedIn ? new Date().toISOString() : undefined,
  }

  setParticipants(participants.map((p) => (p.id === participantId ? updated : p)))

  addActivity({
    participantName: updated.name,
    eventName: updated.eventName,
    action: nextCheckedIn ? "Check-in realizado" : "Check-in desfeito",
  })

  return updated
}

// ==========================================
// Check-in Rules Service (POR EVENTO + SEED)
// ==========================================
function seedRulesForEvent(eventId: string): CheckInRule[] {
  // clona e cria ids novos pra não compartilhar ids entre eventos
  return DEFAULT_CHECKIN_RULES.map((r) => ({
    ...r,
    id: `regra_${generateId()}`,
  }))
}

export async function fetchCheckInRules(eventId: string): Promise<CheckInRule[]> {
  await delay()

  const all = getCheckInRulesByEvent()
  const existing = all[eventId]

  // Se não existir, cria e PERSISTE (isso que faltava)
  if (!existing || existing.length === 0) {
    const seeded = seedRulesForEvent(eventId)
    setCheckInRulesByEvent({ ...all, [eventId]: seeded })
    return [...seeded]
  }

  return [...existing]
}

export async function saveCheckInRules(
  eventId: string,
  rules: CheckInRule[]
): Promise<CheckInRule[]> {
  await delay(500)

  const all = getCheckInRulesByEvent()
  setCheckInRulesByEvent({ ...all, [eventId]: [...rules] })

  const eventName =
  getEvents().find((e) => e.id === eventId)?.name ?? `Evento ${eventId}`

  addActivity({
    participantName: "Sistema",
    eventName: `Regras de check-in (${eventName})`,
    action: "Regras atualizadas",
  })

  return [...rules]
}

// ==========================================
// Dashboard Service
// ==========================================
export async function fetchDashboardStats(): Promise<{
  totalEvents: number
  totalParticipants: number
  checkedIn: number
  activeEvents: number
}> {
  await delay(500)
  const events = getEvents()
  const participants = getParticipants()
  return {
    totalEvents: events.length,
    totalParticipants: participants.length,
    checkedIn: participants.filter((p) => p.checkedIn).length,
    activeEvents: events.filter((e) => e.status === "ativo").length,
  }
}

export async function fetchRecentActivities(): Promise<RecentActivity[]> {
  await delay(400)
  return [...getActivities()].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  )
}