"use client"

import { useState, useEffect, type FormEvent } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Loader2 } from "lucide-react"
import type { Participant, Event } from "@/types"

interface ParticipantFormData {
  name: string
  email: string
  eventId: string
  ticketType: string
}

interface ParticipantFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  participant?: Participant | null
  events: Event[]
  onSubmit: (data: ParticipantFormData) => Promise<void>
}

const initialFormData: ParticipantFormData = {
  name: "",
  email: "",
  eventId: "",
  ticketType: "Standard",
}

export function ParticipantFormDialog({
  open,
  onOpenChange,
  participant,
  events,
  onSubmit,
}: ParticipantFormDialogProps) {
  const [form, setForm] = useState<ParticipantFormData>(initialFormData)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<keyof ParticipantFormData, string>>>({})

  const isEditing = !!participant

  useEffect(() => {
    if (participant) {
      setForm({
        name: participant.name,
        email: participant.email,
        eventId: participant.eventId,
        ticketType: participant.ticketType,
      })
    } else {
      setForm(initialFormData)
    }
    setErrors({})
  }, [participant, open])

  function validate(): boolean {
    const newErrors: Partial<Record<keyof ParticipantFormData, string>> = {}
    if (!form.name.trim()) newErrors.name = "Nome é obrigatório."
    if (!form.email.trim()) newErrors.email = "E-mail é obrigatório."
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      newErrors.email = "E-mail inválido."
    if (!isEditing && !form.eventId) newErrors.eventId = "Selecione um evento."
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      await onSubmit(form)
      onOpenChange(false)
    } catch {
      // error handled by parent
    } finally {
      setSaving(false)
    }
  }

  const activeEvents = events.filter((e) => e.status === "ativo")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar Participante" : "Novo Participante"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Atualize as informações do participante."
              : "Cadastre um novo participante em um evento."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="part-name">Nome</Label>
            <Input
              id="part-name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Nome completo"
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="part-email">E-mail</Label>
            <Input
              id="part-email"
              type="email"
              value={form.email}
              onChange={(e) =>
                setForm((f) => ({ ...f, email: e.target.value }))
              }
              placeholder="email@exemplo.com"
            />
            {errors.email && (
              <p className="text-xs text-destructive">{errors.email}</p>
            )}
          </div>

          {!isEditing && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="part-event">Evento</Label>
              <Select
                value={form.eventId}
                onValueChange={(value) =>
                  setForm((f) => ({ ...f, eventId: value }))
                }
              >
                <SelectTrigger id="part-event">
                  <SelectValue placeholder="Selecione um evento" />
                </SelectTrigger>
                <SelectContent>
                  {activeEvents.map((event) => (
                    <SelectItem key={event.id} value={event.id}>
                      {event.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.eventId && (
                <p className="text-xs text-destructive">{errors.eventId}</p>
              )}
            </div>
          )}

          <div className="flex flex-col gap-2">
            <Label htmlFor="part-ticket">Tipo de Ingresso</Label>
            <Select
              value={form.ticketType}
              onValueChange={(value) =>
                setForm((f) => ({ ...f, ticketType: value }))
              }
            >
              <SelectTrigger id="part-ticket">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Standard">Standard</SelectItem>
                <SelectItem value="VIP">VIP</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="mt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Salvando...
                </>
              ) : isEditing ? (
                "Salvar Alterações"
              ) : (
                "Cadastrar"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
