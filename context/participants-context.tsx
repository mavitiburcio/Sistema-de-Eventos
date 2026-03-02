"use client"

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
} from "react"
import {
  fetchParticipants as apiFetchParticipants,
  createParticipant as apiCreateParticipant,
  updateParticipant as apiUpdateParticipant,
  deleteParticipant as apiDeleteParticipant,
  transferParticipant as apiTransferParticipant,
  toggleParticipantCheckIn as apiToggleParticipantCheckIn,
} from "@/services/api"
import type { Participant, Event } from "@/types"
import { useEvents } from "@/context/events-context"

interface ParticipantsContextValue {
  participants: Participant[]
  loading: boolean
  toggleCheckIn: (participantId: string) => Promise<Participant>
  reload: () => Promise<void>
  createParticipant: (data: {
    name: string
    email: string
    eventId: string
    ticketType: string
  }) => Promise<Participant>
  updateParticipant: (
    id: string,
    data: { name: string; email: string; ticketType: string }
  ) => Promise<Participant>
  deleteParticipant: (id: string) => Promise<void>
  transferParticipant: (
    participantId: string,
    newEventId: string
  ) => Promise<Participant>
}

const ParticipantsContext = createContext<ParticipantsContextValue | null>(null)

export function ParticipantsProvider({ children }: { children: ReactNode }) {
  const { events } = useEvents()
  const [participants, setParticipants] = useState<Participant[]>([])
  const [loading, setLoading] = useState(true)
  const initialLoadDone = useRef(false)

  const reload = useCallback(async () => {
    setLoading(true)
    try {
      const data = await apiFetchParticipants()
      setParticipants(data)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload().then(() => {
      initialLoadDone.current = true
    })
  }, [reload])

  // Sincroniza eventName quando eventos mudarem
  useEffect(() => {
    if (!initialLoadDone.current || events.length === 0) return

    setParticipants((prev) => {
      const eventsMap = new Map<string, Event>()
      for (const evt of events) eventsMap.set(evt.id, evt)

      let changed = false
      const updated = prev.map((p) => {
        const evt = eventsMap.get(p.eventId)
        if (evt && evt.name !== p.eventName) {
          changed = true
          return { ...p, eventName: evt.name }
        }
        return p
      })

      return changed ? updated : prev
    })
  }, [events])

  const createParticipant = useCallback(
    async (data: {
      name: string
      email: string
      eventId: string
      ticketType: string
    }): Promise<Participant> => {
      const newParticipant = await apiCreateParticipant(data)
      setParticipants((prev) => [newParticipant, ...prev])
      return newParticipant
    },
    []
  )

  const updateParticipant = useCallback(
    async (
      id: string,
      data: { name: string; email: string; ticketType: string }
    ): Promise<Participant> => {
      const updated = await apiUpdateParticipant(id, data)
      setParticipants((prev) => prev.map((p) => (p.id === id ? updated : p)))
      return updated
    },
    []
  )

  const deleteParticipant = useCallback(async (id: string): Promise<void> => {
    await apiDeleteParticipant(id)
    setParticipants((prev) => prev.filter((p) => p.id !== id))
  }, [])

  const transferParticipant = useCallback(
    async (participantId: string, newEventId: string): Promise<Participant> => {
      const updated = await apiTransferParticipant(participantId, newEventId)
      setParticipants((prev) =>
        prev.map((p) => (p.id === participantId ? updated : p))
      )
      return updated
    },
    []
  )

  // ✅ NOVO: Toggle check-in
  const toggleCheckIn = useCallback(async (participantId: string) => {
    const updated = await apiToggleParticipantCheckIn(participantId)

    setParticipants((prev) =>
      prev.map((p) => (p.id === participantId ? { ...updated } : p))
    )

    return updated
  }, [])

  return (
    <ParticipantsContext.Provider
      value={{
        participants,
        loading,
        toggleCheckIn,
        reload,
        createParticipant,
        updateParticipant,
        deleteParticipant,
        transferParticipant,
      }}
    >
      {children}
    </ParticipantsContext.Provider>
  )
}

export function useParticipants(): ParticipantsContextValue {
  const context = useContext(ParticipantsContext)
  if (!context) {
    throw new Error("useParticipants must be used within a ParticipantsProvider")
  }
  return context
}