"use client"

import { useEffect, useState, useCallback, useMemo } from "react"
import { fetchCheckInRules, saveCheckInRules } from "@/services/api"
import type { RegraCheckin } from "@/types"
import { useRegrasCheckin } from "@/hooks/use-checkin-rules"
import { CartaoRegraCheckin } from "@/components/checkin-rule-card"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
  Plus,
  Save,
  Loader2,
  ScanLine,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  ShieldCheck,
  CalendarDays,
  Info,
} from "lucide-react"
import { toast } from "sonner"
import { useEvents } from "@/context/events-context"

function EsqueletoRegras() {
  return (
    <div className="flex flex-col gap-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <Card key={i}>
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-4">
              <Skeleton className="h-9 w-9 rounded-lg" />
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-4">
              <Skeleton className="h-9" />
              <Skeleton className="h-9" />
              <Skeleton className="h-9" />
              <Skeleton className="h-9" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function statusLabel(status?: string) {
  switch (status) {
    case "ativo":
      return "Ativo"
    case "rascunho":
      return "Rascunho"
    case "encerrado":
      return "Encerrado"
    case "cancelado":
      return "Cancelado"
    default:
      return status ?? "-"
  }
}

export default function PaginaCheckin() {
  const {
    events,
    activeEvents,
    loading: loadingEvents,
    reload: reloadEvents,
  } = useEvents()

  const {
    regras,
    errosValidacao,
    temAlteracoes,
    definirRegras,
    adicionarRegra,
    atualizarRegra,
    removerRegra,
    alternarAtiva,
    validar,
    marcarLimpo,
  } = useRegrasCheckin()

  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [confirmarSalvar, setConfirmarSalvar] = useState(false)

  // Evento selecionado (regras são por evento)
  const [eventoIdSelecionado, setEventoIdSelecionado] = useState<string>("")

  // Para bloquear troca de evento se tiver alterações não salvas
  const [eventoIdPendente, setEventoIdPendente] = useState<string | null>(null)
  const [confirmarTrocaEvento, setConfirmarTrocaEvento] = useState(false)

  // Define um evento padrão ao abrir a página (prioriza ativo)
  useEffect(() => {
    if (!eventoIdSelecionado && events.length > 0) {
      const first = activeEvents[0]?.id ?? events[0].id
      setEventoIdSelecionado(first)
    }
  }, [events, activeEvents, eventoIdSelecionado])

  // Se o evento selecionado sumir (foi apagado), escolhe outro
  useEffect(() => {
    if (!eventoIdSelecionado) return
    const exists = events.some((e) => e.id === eventoIdSelecionado)
    if (!exists && events.length > 0) {
      const first = activeEvents[0]?.id ?? events[0].id
      setEventoIdSelecionado(first)
    }
  }, [events, activeEvents, eventoIdSelecionado])

  const eventoSelecionado = useMemo(() => {
    return events.find((e) => e.id === eventoIdSelecionado)
  }, [events, eventoIdSelecionado])

  const carregarRegras = useCallback(
    async (eventId: string) => {
      if (!eventId) return
      setCarregando(true)
      try {
        const dados = await fetchCheckInRules(eventId)
        definirRegras(dados)
        // IMPORTANTE: quando carrega regras de outro evento,
        // o estado deve ficar "limpo" (sem alterações pendentes)
        marcarLimpo()
      } catch {
        toast.error("Erro ao carregar regras de check-in.")
      } finally {
        setCarregando(false)
      }
    },
    [definirRegras, marcarLimpo]
  )

  // Carrega regras sempre que mudar o evento
  useEffect(() => {
    if (!eventoIdSelecionado) return
    carregarRegras(eventoIdSelecionado)
  }, [eventoIdSelecionado, carregarRegras])

  // Recarrega quando storage for atualizado (mudança em outra tela)
  useEffect(() => {
    const onUpdate = async () => {
      await reloadEvents()
      if (eventoIdSelecionado) {
        // recarrega regras do evento atual (caso tenham sido editadas em outro lugar)
        carregarRegras(eventoIdSelecionado)
      }
    }
    window.addEventListener("fade:store-updated", onUpdate)
    return () => window.removeEventListener("fade:store-updated", onUpdate)
  }, [reloadEvents, carregarRegras, eventoIdSelecionado])

  function aoAdicionarRegra() {
    if (!eventoIdSelecionado) {
      toast.error("Selecione um evento antes de adicionar regras.")
      return
    }

    const novaRegra: RegraCheckin = {
      id: `regra_${Math.random().toString(36).substring(2, 9)}`,
      nome: "",
      tipo: "qr_code",
      minutosAntes: 30,
      minutosDepois: 15,
      ehObrigatoria: false,
      estaAtiva: true,
    }

    adicionarRegra(novaRegra)
  }

  function aoTentarSalvar() {
    if (!eventoIdSelecionado) {
      toast.error("Selecione um evento antes de salvar.")
      return
    }

    const estaValido = validar()
    if (!estaValido) {
      toast.error("Corrija os erros antes de salvar.")
      return
    }

    setConfirmarSalvar(true)
  }

  async function aoConfirmarSalvar() {
    setConfirmarSalvar(false)
    setSalvando(true)
    try {
      await saveCheckInRules(eventoIdSelecionado, regras)
      marcarLimpo()
      toast.success("Regras de check-in salvas com sucesso!")
    } catch {
      toast.error("Erro ao salvar as regras.")
    } finally {
      setSalvando(false)
    }
  }

  // Troca de evento com proteção (não perder edições)
  function onTrocarEvento(nextId: string) {
    if (nextId === eventoIdSelecionado) return

    if (temAlteracoes) {
      setEventoIdPendente(nextId)
      setConfirmarTrocaEvento(true)
      return
    }

    setEventoIdSelecionado(nextId)
  }

  function confirmarTroca() {
    const next = eventoIdPendente
    setConfirmarTrocaEvento(false)
    setEventoIdPendente(null)
    if (next) setEventoIdSelecionado(next)
  }

  function cancelarTroca() {
    setConfirmarTrocaEvento(false)
    setEventoIdPendente(null)
  }

  const regrasAtivas = regras.filter((r) => r.estaAtiva)
  const regrasObrigatorias = regras.filter((r) => r.ehObrigatoria && r.estaAtiva)

  const errosGlobais = errosValidacao.filter((e) => e.regraId === "global")
  const erroConflitoCritico = errosGlobais.find(
    (e) => e.nomeRegra === "Conflito Critico"
  )
  const outrosErrosGlobais = errosGlobais.filter(
    (e) => e.nomeRegra !== "Conflito Critico"
  )

  const desabilitarSalvar =
    salvando || !temAlteracoes || !eventoIdSelecionado || carregando

  return (
    <section aria-label="Configuração de Check-in" className="flex flex-col gap-6">
      <header className="flex flex-col gap-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Configuração de Check-in
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Gerencie as regras de validação para check-in dos participantes por evento.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
            <Button
              variant="outline"
              onClick={aoAdicionarRegra}
              disabled={!eventoIdSelecionado || carregando}
            >
              <Plus className="mr-2 h-4 w-4" />
              Nova Regra
            </Button>

            <Button onClick={aoTentarSalvar} disabled={desabilitarSalvar}>
              {salvando ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Salvar Regras
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Select do Evento */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CalendarDays className="h-4 w-4" />
                <span>Evento</span>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end w-full sm:w-auto">
                <Select value={eventoIdSelecionado} onValueChange={onTrocarEvento}>
                  <SelectTrigger
                    className="w-full sm:w-90"
                    aria-label="Selecionar evento"
                    disabled={loadingEvents || events.length === 0}
                  >
                    <SelectValue
                      placeholder={
                        loadingEvents ? "Carregando eventos..." : "Selecione um evento"
                      }
                    />
                  </SelectTrigger>

                  <SelectContent>
                    {events.map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        {e.name} ({statusLabel(e.status)})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {eventoSelecionado && (
                  <Badge variant="secondary" className="w-fit">
                    Status: {statusLabel(eventoSelecionado.status)}
                  </Badge>
                )}
              </div>
            </div>

            {eventoSelecionado && eventoSelecionado.status !== "ativo" && (
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-muted bg-muted/30 p-3">
                <Info className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Este evento está{" "}
                  <strong className="text-foreground">
                    {statusLabel(eventoSelecionado.status)}
                  </strong>
                  . Você pode configurar as regras, mas o sistema pode bloquear
                  inscrição/transferência para eventos não ativos.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </header>

      {/* Cartoes Resumo */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ScanLine className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{regras.length}</p>
              <p className="text-xs text-muted-foreground">Total de Regras</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-chart-2/10 text-chart-2">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {regrasAtivas.length}
              </p>
              <p className="text-xs text-muted-foreground">Regras Ativas</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-chart-3/10 text-chart-3">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {regrasObrigatorias.length}
              </p>
              <p className="text-xs text-muted-foreground">Obrigatórias</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alerta de Conflito de Janela Critica */}
      {erroConflitoCritico && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border-2 border-destructive/50 bg-destructive/10 p-4 shadow-sm shadow-destructive/5"
        >
          <ShieldAlert className="h-6 w-6 text-destructive shrink-0 mt-0.5" />
          <div className="flex flex-col gap-1.5">
            <p className="text-sm font-bold text-destructive">
              Conflito de Janela Critica
            </p>
            <p className="text-sm text-destructive/90 leading-relaxed">
              {erroConflitoCritico.mensagem}
            </p>
            <p className="text-xs text-destructive/70 mt-1">
              Todas as regras obrigatórias devem compartilhar ao menos 1 minuto em
              comum nas suas janelas de tempo.
            </p>
          </div>
        </div>
      )}

      {/* Outros Erros Globais de Validacao */}
      {outrosErrosGlobais.length > 0 && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4"
        >
          <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium text-destructive">Erro de Validação</p>
            {outrosErrosGlobais.map((erro, i) => (
              <p key={i} className="text-sm text-destructive/80">
                {erro.mensagem}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* ✅ Aviso: precisa ter ao menos 1 obrigatória ativa */}
      {eventoIdSelecionado && !carregando && regras.length > 0 && regrasObrigatorias.length === 0 && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4"
        >
          <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium text-destructive">Atenção</p>
            <p className="text-sm text-destructive/80">
              É necessário ter ao menos <strong>1 regra obrigatória</strong> ativa para salvar.
            </p>
          </div>
        </div>
      )}

      {/* Indicador de alteracoes nao salvas */}
      {temAlteracoes && (
        <div className="flex items-center gap-2 rounded-lg border border-chart-5/30 bg-chart-5/5 px-4 py-2.5">
          <div className="h-2 w-2 rounded-full bg-chart-5 animate-pulse" />
          <p className="text-xs text-chart-5 font-medium">
            Você tem alterações não salvas.
          </p>
        </div>
      )}

      {/* Lista de Regras */}
      {carregando ? (
        <EsqueletoRegras />
      ) : !eventoIdSelecionado ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <CalendarDays className="h-12 w-12 text-muted-foreground/30 mb-4" />
            <p className="text-sm font-medium text-muted-foreground">
              Selecione um evento para configurar as regras.
            </p>
            <p className="text-xs text-muted-foreground/70 mt-1">
              As regras são armazenadas separadamente para cada evento.
            </p>
          </CardContent>
        </Card>
      ) : regras.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <ScanLine className="h-12 w-12 text-muted-foreground/30 mb-4" />
            <p className="text-sm font-medium text-muted-foreground">
              Nenhuma regra de check-in configurada.
            </p>
            <p className="text-xs text-muted-foreground/70 mt-1 mb-4">
              Adicione sua primeira regra para começar.
            </p>
            <Button variant="outline" onClick={aoAdicionarRegra}>
              <Plus className="mr-2 h-4 w-4" />
              Nova Regra
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {regras.map((regra) => (
            <CartaoRegraCheckin
              key={regra.id}
              regra={regra}
              erros={errosValidacao}
              aoAtualizar={(atualizacoes) => atualizarRegra(regra.id, atualizacoes)}
              aoRemover={() => removerRegra(regra.id)}
              aoAlternarAtiva={() => alternarAtiva(regra.id)}
            />
          ))}
        </div>
      )}

      {/* Painel de Informacoes de Validacao */}
      {regras.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-muted-foreground" />
              Regras de Validação
            </CardTitle>
            <CardDescription>
              O sistema aplica as seguintes verificações ao salvar:
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <Badge variant="outline" className="mt-0.5 shrink-0 text-xs">
                  1
                </Badge>
                <span>
                  Deve haver ao menos{" "}
                  <strong className="text-foreground">1 regra ativa</strong>.
                </span>
              </li>

              <li className="flex items-start gap-2">
                <Badge variant="outline" className="mt-0.5 shrink-0 text-xs">
                  2
                </Badge>
                <span>
                  Deve haver ao menos{" "}
                  <strong className="text-foreground">1 regra obrigatória</strong>{" "}
                  ativa.
                </span>
              </li>

              <li className="flex items-start gap-2">
                <Badge variant="outline" className="mt-0.5 shrink-0 text-xs">
                  3
                </Badge>
                <span>
                  Regras{" "}
                  <strong className="text-foreground">obrigatórias</strong> ativas
                  devem ter uma interseção de tempo comum entre todas as janelas.
                </span>
              </li>

              <li className="flex items-start gap-2">
                <Badge variant="outline" className="mt-0.5 shrink-0 text-xs">
                  4
                </Badge>
                <span>
                  Cada regra ativa deve ter um{" "}
                  <strong className="text-foreground">nome</strong> e uma janela de
                  validação de ao menos{" "}
                  <strong className="text-foreground">1 minuto</strong>.
                </span>
              </li>
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Dialogo de Confirmacao de Salvamento */}
      <AlertDialog open={confirmarSalvar} onOpenChange={setConfirmarSalvar}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Salvar Regras de Check-in</AlertDialogTitle>
            <AlertDialogDescription>
              Você está prestes a salvar {regras.length} regra(s), sendo{" "}
              {regrasAtivas.length} ativa(s) e {regrasObrigatorias.length} obrigatória(s).
              Deseja continuar?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={aoConfirmarSalvar}>Salvar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Dialogo: trocar evento com alterações */}
      <AlertDialog open={confirmarTrocaEvento} onOpenChange={setConfirmarTrocaEvento}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Alterações não salvas</AlertDialogTitle>
            <AlertDialogDescription>
              Você tem alterações não salvas neste evento. Se trocar agora, você vai perder
              essas mudanças. Deseja continuar?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={cancelarTroca}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmarTroca}>
              Trocar mesmo assim
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}