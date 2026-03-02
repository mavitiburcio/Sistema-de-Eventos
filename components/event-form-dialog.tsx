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
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Loader2 } from "lucide-react"
import type { Event, EventFormData } from "@/types"

interface EventFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  event?: Event | null
  onSubmit: (data: EventFormData) => Promise<void>
}

const initialFormData: EventFormData = {
  name: "",
  description: "",
  date: "",
  location: "",
  status: "rascunho",
  capacity: 100,
}

export function EventFormDialog({ open, onOpenChange, event, onSubmit }: EventFormDialogProps) {
  const [form, setForm] = useState<EventFormData>(initialFormData)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<keyof EventFormData, string>>>({})

  const isEditing = !!event

  useEffect(() => {
    if (event) {
      setForm({
        name: event.name,
        description: event.description,
        date: event.date.slice(0, 16),
        location: event.location,
        status: event.status,
        capacity: event.capacity,
      })
    } else {
      setForm(initialFormData)
    }
    setErrors({})
  }, [event, open])

  function validate(): boolean {
    const newErrors: Partial<Record<keyof EventFormData, string>> = {}
    if (!form.name.trim()) newErrors.name = "Nome é obrigatório."
    if (!form.date) newErrors.date = "Data é obrigatória."
    if (!form.location.trim()) newErrors.location = "Local é obrigatório."
    if (form.capacity < 1) newErrors.capacity = "Capacidade deve ser ao menos 1."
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Editar Evento" : "Novo Evento"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Atualize as informações do evento." : "Preencha os dados para criar um novo evento."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="evt-name">Nome do Evento</Label>
            <Input
              id="evt-name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Nome do evento"
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="evt-desc">Descrição</Label>
            <Textarea
              id="evt-desc"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Descreva o evento..."
              rows={3}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="evt-date">Data e Hora</Label>
              <Input
                id="evt-date"
                type="datetime-local"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              />
              {errors.date && <p className="text-xs text-destructive">{errors.date}</p>}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="evt-capacity">Capacidade</Label>
              <Input
                id="evt-capacity"
                type="number"
                min={1}
                value={form.capacity}
                onChange={(e) => setForm((f) => ({ ...f, capacity: parseInt(e.target.value) || 0 }))}
              />
              {errors.capacity && <p className="text-xs text-destructive">{errors.capacity}</p>}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="evt-location">Local</Label>
            <Input
              id="evt-location"
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
              placeholder="Local do evento"
            />
            {errors.location && <p className="text-xs text-destructive">{errors.location}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="evt-status">Status</Label>
            <Select
              value={form.status}
              onValueChange={(value) =>
                setForm((f) => ({ ...f, status: value as EventFormData["status"] }))
              }
            >
              <SelectTrigger id="evt-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rascunho">Rascunho</SelectItem>
                <SelectItem value="ativo">Ativo</SelectItem>
                <SelectItem value="encerrado">Encerrado</SelectItem>
                <SelectItem value="cancelado">Cancelado</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="mt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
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
                "Criar Evento"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
