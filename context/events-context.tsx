"use client"

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react"
import {
  fetchEvents as apiFetchEvents,
  createEvent as apiCreateEvent,
  updateEvent as apiUpdateEvent,
  deleteEvent as apiDeleteEvent,
} from "@/services/api"
import type { Event, EventFormData } from "@/types"

interface EventsContextValue {
  events: Event[]
  loading: boolean
  reload: () => Promise<void>
  createEvent: (data: EventFormData) => Promise<Event>
  updateEvent: (id: string, data: Partial<EventFormData>) => Promise<Event>
  deleteEvent: (id: string) => Promise<void>
  activeEvents: Event[]
}

const EventsContext = createContext<EventsContextValue | null>(null)

export function EventsProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)

  const reload = useCallback(async () => {
    setLoading(true)
    try {
      const data = await apiFetchEvents()
      setEvents(data)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  useEffect(() => {
    const onUpdate = () => reload()
    window.addEventListener("fade:store-updated", onUpdate)
    return () => window.removeEventListener("fade:store-updated", onUpdate)
  }, [reload])

  const createEvent = useCallback(
    async (data: EventFormData): Promise<Event> => {
      const newEvent = await apiCreateEvent(data)
      setEvents((prev) => [newEvent, ...prev])
      return newEvent
    },
    []
  )

  const updateEvent = useCallback(
    async (id: string, data: Partial<EventFormData>): Promise<Event> => {
      const updated = await apiUpdateEvent(id, data)
      setEvents((prev) =>
        prev.map((e) => (e.id === id ? { ...updated } : e))
      )
      return updated
    },
    []
  )

  const deleteEvent = useCallback(
    async (id: string): Promise<void> => {
      await apiDeleteEvent(id)
      setEvents((prev) => prev.filter((e) => e.id !== id))
    },
    []
  )

  const activeEvents = events.filter((e) => e.status === "ativo")

  return (
    <EventsContext.Provider
      value={{ events, loading, reload, createEvent, updateEvent, deleteEvent, activeEvents }}
    >
      {children}
    </EventsContext.Provider>
  )
}

export function useEvents(): EventsContextValue {
  const context = useContext(EventsContext)
  if (!context) {
    throw new Error("useEvents must be used within an EventsProvider")
  }
  return context
}
