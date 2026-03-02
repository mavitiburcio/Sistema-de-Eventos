import {
  loginService,
  fetchEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  fetchParticipants,
  createParticipant,
  updateParticipant,
  deleteParticipant,
  transferParticipant,
  fetchCheckInRules,
  saveCheckInRules,
  fetchDashboardStats,
} from "@/services/api"
import type { EventFormData } from "@/types"

describe("Auth Service", () => {
  it("returns user and token for valid credentials", async () => {
    const result = await loginService("admin@eventos.com", "123456")
    expect(result.user).toBeDefined()
    expect(result.user.email).toBe("admin@eventos.com")
    expect(result.token).toBeTruthy()
  })

  it("throws for invalid credentials", async () => {
    await expect(loginService("wrong@email.com", "wrong")).rejects.toThrow(
      "Credenciais inválidas"
    )
  })
})

describe("Events Service", () => {
  it("fetches a list of events", async () => {
    const events = await fetchEvents()
    expect(Array.isArray(events)).toBe(true)
    expect(events.length).toBeGreaterThan(0)
    expect(events[0]).toHaveProperty("id")
    expect(events[0]).toHaveProperty("name")
    expect(events[0]).toHaveProperty("status")
  })

  it("creates a new event", async () => {
    const data: EventFormData = {
      name: "Evento de Teste",
      description: "Descrição",
      date: "2026-06-01T10:00:00",
      location: "Local Teste",
      status: "rascunho",
      capacity: 50,
    }
    const created = await createEvent(data)
    expect(created.id).toBeTruthy()
    expect(created.name).toBe("Evento de Teste")
    expect(created.registeredCount).toBe(0)
  })

  it("updates an existing event", async () => {
    const events = await fetchEvents()
    const first = events[0]
    const updated = await updateEvent(first.id, { name: "Nome Atualizado" })
    expect(updated.name).toBe("Nome Atualizado")
  })

  it("deletes an event", async () => {
    const eventsBefore = await fetchEvents()
    const countBefore = eventsBefore.length
    await deleteEvent(eventsBefore[0].id)
    const eventsAfter = await fetchEvents()
    expect(eventsAfter.length).toBe(countBefore - 1)
  })
})

describe("Participants Service", () => {
  it("fetches a list of participants", async () => {
    const participants = await fetchParticipants()
    expect(Array.isArray(participants)).toBe(true)
    expect(participants[0]).toHaveProperty("name")
    expect(participants[0]).toHaveProperty("email")
    expect(participants[0]).toHaveProperty("eventName")
  })

  it("creates a new participant", async () => {
    const events = await fetchEvents()
    const activeEvent = events.find((e) => e.status === "ativo")
    if (!activeEvent) return

    const created = await createParticipant({
      name: "Teste Participante",
      email: "teste@email.com",
      eventId: activeEvent.id,
      ticketType: "Standard",
    })
    expect(created.name).toBe("Teste Participante")
    expect(created.checkedIn).toBe(false)
  })

  it("updates a participant", async () => {
    const participants = await fetchParticipants()
    const first = participants[0]
    const updated = await updateParticipant(first.id, {
      name: "Nome Atualizado",
      email: first.email,
      ticketType: "VIP",
    })
    expect(updated.name).toBe("Nome Atualizado")
    expect(updated.ticketType).toBe("VIP")
  })

  it("deletes a participant", async () => {
    const before = await fetchParticipants()
    const countBefore = before.length
    await deleteParticipant(before[0].id)
    const after = await fetchParticipants()
    expect(after.length).toBe(countBefore - 1)
  })

  it("transfers a participant to another event", async () => {
    const participants = await fetchParticipants()
    const events = await fetchEvents()
    const participant = participants[0]
    const targetEvent = events.find(
      (e) => e.id !== participant.eventId && e.status === "ativo"
    )
    if (!targetEvent) return

    const transferred = await transferParticipant(participant.id, targetEvent.id)
    expect(transferred.eventId).toBe(targetEvent.id)
    expect(transferred.eventName).toBe(targetEvent.name)
    expect(transferred.checkedIn).toBe(false)
  })
})

describe("Check-in Rules Service", () => {
  it("busca regras de check-in", async () => {
    const regras = await fetchCheckInRules()
    expect(Array.isArray(regras)).toBe(true)
    expect(regras[0]).toHaveProperty("tipo")
    expect(regras[0]).toHaveProperty("minutosAntes")
  })

  it("salva regras de check-in atualizadas", async () => {
    const regras = await fetchCheckInRules()
    regras[0].nome = "Regra Atualizada"
    const salvas = await saveCheckInRules(regras)
    expect(salvas[0].nome).toBe("Regra Atualizada")
  })
})

describe("Dashboard Service", () => {
  it("returns dashboard stats", async () => {
    const stats = await fetchDashboardStats()
    expect(stats).toHaveProperty("totalEvents")
    expect(stats).toHaveProperty("totalParticipants")
    expect(stats).toHaveProperty("checkedIn")
    expect(stats).toHaveProperty("activeEvents")
    expect(typeof stats.totalEvents).toBe("number")
  })
})
