"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Trash2,
  QrCode,
  FileText,
  Fingerprint,
  ListChecks,
  Mail,
  GripVertical,
} from "lucide-react"
import type { RegraCheckin, ErroValidacaoCheckin } from "@/types"
import { cn } from "@/lib/utils"

const configuracaoTipo: Record<
  RegraCheckin["tipo"],
  { rotulo: string; icone: typeof QrCode }
> = {
  qr_code: { rotulo: "QR Code", icone: QrCode },
  documento: { rotulo: "Documento", icone: FileText },
  biometria: { rotulo: "Biometria", icone: Fingerprint },
  lista: { rotulo: "Lista", icone: ListChecks },
  convite: { rotulo: "Convite", icone: Mail },
}

interface CartaoRegraCheckinProps {
  regra: RegraCheckin
  erros: ErroValidacaoCheckin[]
  aoAtualizar: (atualizacoes: Partial<RegraCheckin>) => void
  aoRemover: () => void
  aoAlternarAtiva: () => void
}

export function CartaoRegraCheckin({
  regra,
  erros,
  aoAtualizar,
  aoRemover,
  aoAlternarAtiva,
}: CartaoRegraCheckinProps) {
  const infoTipo = configuracaoTipo[regra.tipo]
  const Icone = infoTipo.icone
  const errosRegra = erros.filter((e) => e.regraId === regra.id)
  const temErros = errosRegra.length > 0

  return (
    <Card
      className={cn(
        "transition-all",
        !regra.estaAtiva && "opacity-60",
        temErros && "border-destructive/50 shadow-sm shadow-destructive/10"
      )}
    >
      <CardContent className="p-5">
        {/* Cabecalho */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-1 text-muted-foreground">
              <GripVertical className="h-4 w-4 shrink-0 cursor-grab" />
            </div>
            <div
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                regra.estaAtiva
                  ? "bg-primary/10 text-primary"
                  : "bg-muted text-muted-foreground"
              )}
            >
              <Icone className="h-4 w-4" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-semibold text-foreground truncate">
                {regra.nome || "Nova Regra"}
              </span>
              <span className="text-xs text-muted-foreground">
                {infoTipo.rotulo}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {regra.ehObrigatoria && (
              <Badge variant="secondary" className="text-xs">
                Obrigatória
              </Badge>
            )}
            <Switch
              checked={regra.estaAtiva}
              onCheckedChange={aoAlternarAtiva}
              disabled={regra.ehObrigatoria && regra.estaAtiva}
              aria-label={
                regra.ehObrigatoria && regra.estaAtiva
                  ? `Regra ${regra.nome} é obrigatória e não pode ser desativada`
                  : `${regra.estaAtiva ? "Desativar" : "Ativar"} regra ${regra.nome}`
              }
            />
          </div>
        </div>

        {/* Erros */}
        {errosRegra.length > 0 && (
          <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
            {errosRegra.map((erro, i) => (
              <p key={i} className="text-xs text-destructive">
                {erro.mensagem}
              </p>
            ))}
          </div>
        )}

        {/* Campos do Formulario */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor={`regra-nome-${regra.id}`}
              className="text-xs text-muted-foreground"
            >
              Nome da Regra
            </Label>
            <Input
              id={`regra-nome-${regra.id}`}
              value={regra.nome}
              onChange={(e) => aoAtualizar({ nome: e.target.value })}
              placeholder="Nome da regra"
              className="h-9"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor={`regra-tipo-${regra.id}`}
              className="text-xs text-muted-foreground"
            >
              Tipo
            </Label>
            <Select
              value={regra.tipo}
              onValueChange={(valor) =>
                aoAtualizar({ tipo: valor as RegraCheckin["tipo"] })
              }
            >
              <SelectTrigger id={`regra-tipo-${regra.id}`} className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="qr_code">QR Code</SelectItem>
                <SelectItem value="documento">Documento</SelectItem>
                <SelectItem value="biometria">Biometria</SelectItem>
                <SelectItem value="lista">Lista</SelectItem>
                <SelectItem value="convite">Convite</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor={`regra-antes-${regra.id}`}
              className="text-xs text-muted-foreground"
            >
              Min. Antes
            </Label>
            <Input
              id={`regra-antes-${regra.id}`}
              type="number"
              min={0}
              value={regra.minutosAntes}
              onChange={(e) =>
                aoAtualizar({ minutosAntes: parseInt(e.target.value) || 0 })
              }
              className="h-9"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor={`regra-depois-${regra.id}`}
              className="text-xs text-muted-foreground"
            >
              Min. Depois
            </Label>
            <Input
              id={`regra-depois-${regra.id}`}
              type="number"
              min={0}
              value={regra.minutosDepois}
              onChange={(e) =>
                aoAtualizar({ minutosDepois: parseInt(e.target.value) || 0 })
              }
              className="h-9"
            />
          </div>
        </div>

        {/* Acoes do Rodape */}
        <div className="flex flex-col gap-3 mt-4 pt-4 border-t border-border sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Switch
              id={`regra-obrigatoria-${regra.id}`}
              checked={regra.ehObrigatoria}
              onCheckedChange={(marcada) => aoAtualizar({ ehObrigatoria: marcada })}
              aria-label={`Tornar regra ${regra.nome} obrigatória`}
            />
            <Label
              htmlFor={`regra-obrigatoria-${regra.id}`}
              className="text-xs text-muted-foreground cursor-pointer"
            >
              Obrigatória
            </Label>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={aoRemover}
              disabled={regra.ehObrigatoria}
              className={cn(
                regra.ehObrigatoria
                  ? "text-muted-foreground/40 cursor-not-allowed"
                  : "text-destructive hover:text-destructive hover:bg-destructive/10"
              )}
              aria-label={
                regra.ehObrigatoria
                  ? `Não é possível remover a regra ${regra.nome} enquanto for obrigatória`
                  : `Remover regra ${regra.nome}`
              }
            >
              <Trash2 className="mr-1 h-3.5 w-3.5" />
              <span className="hidden sm:inline">Remover</span>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Alias para compatibilidade
export const CheckInRuleCard = CartaoRegraCheckin