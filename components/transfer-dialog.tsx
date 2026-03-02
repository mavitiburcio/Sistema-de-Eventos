"use client"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Loader2, ArrowRightLeft } from "lucide-react"
import type { Participant, Event } from "@/types"

interface TransferDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  participant: Participant | null
  events: Event[]
  onTransfer: (participantId: string, newEventId: string) => Promise<void>
}

export function TransferDialog({ open, onOpenChange, participant, events, onTransfer }: TransferDialogProps) {
  const [selectedEventId, setSelectedEventId] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setSelectedEventId("")
  }, [open])

  const availableEvents = events.filter(
    (e) => e.id !== participant?.eventId && e.status === "ativo"
  )

  async function handleTransfer() {
    if (!participant || !selectedEventId) return
    setSaving(true)
    try {
      await onTransfer(participant.id, selectedEventId)
      onOpenChange(false)
    } catch {
      // handled by parent
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ArrowRightLeft className="h-5 w-5 text-primary" />
            Transferir Participante
          </DialogTitle>
          <DialogDescription>
            Transferir <strong>{participant?.name}</strong> de{" "}
            <strong>{participant?.eventName}</strong> para outro evento.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3 py-2">
          <Label htmlFor="transfer-event">Evento de Destino</Label>
          {availableEvents.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Não há outros eventos ativos disponíveis para transferência.
            </p>
          ) : (
            <Select value={selectedEventId} onValueChange={setSelectedEventId}>
              <SelectTrigger id="transfer-event">
                <SelectValue placeholder="Selecione um evento" />
              </SelectTrigger>
              <SelectContent>
                {availableEvents.map((event) => (
                  <SelectItem key={event.id} value={event.id}>
                    {event.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleTransfer} disabled={!selectedEventId || saving}>
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Transferindo...
              </>
            ) : (
              "Transferir"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
