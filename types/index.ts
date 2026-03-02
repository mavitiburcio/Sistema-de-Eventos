// ==========================================
// Tipos - Sistema de Eventos
// ==========================================

export interface User {
  id: string
  name: string
  email: string
  role: "organizer" | "admin"
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

export interface Event {
  id: string
  name: string
  description: string
  date: string
  location: string
  status: "ativo" | "encerrado" | "cancelado" | "rascunho"
  capacity: number
  registeredCount: number
  createdAt: string
}

export interface Participant {
  id: string
  name: string
  email: string
  eventId: string
  eventName: string
  checkedIn: boolean
  checkInTime?: string
  ticketType: string
}

export interface RegraCheckin {
  id: string
  nome: string
  tipo: "qr_code" | "documento" | "biometria" | "lista" | "convite"
  minutosAntes: number
  minutosDepois: number
  ehObrigatoria: boolean
  estaAtiva: boolean
}

export interface RecentActivity {
  id: string
  participantName: string
  eventName: string
  action: string
  timestamp: string
}

export type EventFormData = Omit<Event, "id" | "createdAt" | "registeredCount">

export interface ErroValidacaoCheckin {
  regraId: string
  nomeRegra: string
  mensagem: string
}

// Portuguese aliases for backward compatibility
export type Usuario = User
export type EstadoAutenticacao = AuthState
export type Evento = Event
export type Participante = Participant
export type CheckInRule = RegraCheckin
export type AtividadeRecente = RecentActivity
export type DadosFormularioEvento = EventFormData
export type CheckInValidationError = ErroValidacaoCheckin
