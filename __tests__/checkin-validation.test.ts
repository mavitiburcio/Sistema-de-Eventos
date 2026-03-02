import { validarRegras } from "@/hooks/use-checkin-rules"
import type { RegraCheckin } from "@/types"

function criarRegra(sobrescrever: Partial<RegraCheckin> = {}): RegraCheckin {
  return {
    id: "regra_teste",
    nome: "Regra Teste",
    tipo: "qr_code",
    minutosAntes: 30,
    minutosDepois: 15,
    ehObrigatoria: false,
    estaAtiva: true,
    ...sobrescrever,
  }
}

describe("validarRegras", () => {
  it("retorna erro quando nao ha regras ativas", () => {
    const regras = [criarRegra({ estaAtiva: false })]
    const erros = validarRegras(regras)
    expect(erros).toHaveLength(1)
    expect(erros[0].regraId).toBe("global")
    expect(erros[0].mensagem).toContain("ao menos 1 regra ativa")
  })

  it("nao retorna erros para uma regra ativa valida", () => {
    const regras = [criarRegra({ estaAtiva: true })]
    const erros = validarRegras(regras)
    expect(erros).toHaveLength(0)
  })

  it("detecta Conflito de Janela Critica quando regras obrigatorias nao tem intersecao comum", () => {
    // Regra A: janela [-5, +5], Regra B: janela [-50, +2]
    // Intersecao: max(-5, -50)=-5, min(5, 2)=2 => [-5, 2] existe => sem conflito
    // Para ter conflito: A=[-5, +5], B=[-100, -10] (minutosAntes=100, minutosDepois=-10 nao e possivel)
    // Vamos usar: A=[-2, +2], B=[-30, -5] nao possivel com minutosDepois positivo
    // Conflito real: A abre muito tarde, B fecha muito cedo
    // A: minutosAntes=2, minutosDepois=3 => janela [-2, +3]
    // B: minutosAntes=60, minutosDepois=0 => janela [-60, 0] (mas minutosDepois=0 gera erro de janela minima)
    // Melhor: A: minutosAntes=5, minutosDepois=10 => [-5, +10]
    //         B: minutosAntes=30, minutosDepois=1  => [-30, +1]
    //         C: minutosAntes=1, minutosDepois=20  => [-1, +20]
    // Intersecao AB: max(-5,-30)=-5, min(10,1)=1 => [-5, 1] OK
    // Intersecao ABC: max(-5,-30,-1)=-1, min(10,1,20)=1 => [-1, 1] OK, nao conflita
    // Para conflitar de verdade:
    // A: minutosAntes=10, minutosDepois=1 => [-10, +1]
    // B: minutosAntes=1, minutosDepois=10 => [-1, +10]
    // Intersecao: max(-10,-1)=-1, min(1,10)=1 => [-1, 1] existe, sem conflito
    // Para forcar conflito precisamos de janelas que nao se cruzem:
    // Impossivel com 2 regras que ambas cobrem tempo 0, ja que todas janelas incluem alguma parte em torno do evento
    // Vamos usar 3 regras onde a intersecao de todas e vazia:
    // A: minutosAntes=20, minutosDepois=1 => [-20, +1]
    // B: minutosAntes=1, minutosDepois=20 => [-1, +20]
    // C: minutosAntes=5, minutosDepois=5  => [-5, +5]
    // Intersecao: max(-20,-1,-5)=-1, min(1,20,5)=1 => [-1,1] existe
    // Conclusao: com todas as janelas cobrindo ambos os lados de 0, sempre havera intersecao.
    // Conflito so ocorre se uma regra tiver minutosDepois muito pequeno e outra minutosAntes muito pequeno.
    // Exemplo real de conflito:
    // A: minutosAntes=30, minutosDepois=2 => [-30, +2]
    // B: minutosAntes=1, minutosDepois=30 => [-1, +30]
    // Intersecao: max(-30,-1)=-1, min(2,30)=2 => [-1,2] existe
    // Para ter janela vazia: min deve ser <= max da intersecao
    // Isso so acontece se inicio >= fim
    // Precisamos que max(todos os -minutosAntes) >= min(todos os minutosDepois)
    // Ou seja: o MAIOR valor de -minutosAntes >= o MENOR valor de minutosDepois
    // = -(menor minutosAntes) >= menor minutosDepois
    // = menor minutosDepois + menor minutosAntes <= 0
    // Impossivel com valores positivos! A menos que minutosAntes ou minutosDepois seja 0.
    // Caso: A minutosAntes=0, minutosDepois=5 => [0, 5]
    //        B minutosAntes=5, minutosDepois=0 => [-5, 0]
    // Intersecao: max(0,-5)=0, min(5,0)=0 => [0,0] vazia (inicio >= fim)!
    const regras = [
      criarRegra({
        id: "r1",
        nome: "Regra A",
        ehObrigatoria: true,
        estaAtiva: true,
        minutosAntes: 0,
        minutosDepois: 5,
      }),
      criarRegra({
        id: "r2",
        nome: "Regra B",
        ehObrigatoria: true,
        estaAtiva: true,
        minutosAntes: 5,
        minutosDepois: 0,
      }),
    ]
    const erros = validarRegras(regras)
    const erroConflito = erros.find((e) => e.mensagem.includes("Conflito de Janela Crítica"))
    expect(erroConflito).toBeDefined()
  })

  it("nao detecta conflito quando regras obrigatorias tem intersecao comum", () => {
    // A: [-30, +15], B: [-20, +10] => intersecao [-20, +10] existe
    const regras = [
      criarRegra({
        id: "r1",
        nome: "QR Code",
        ehObrigatoria: true,
        estaAtiva: true,
        minutosAntes: 30,
        minutosDepois: 15,
      }),
      criarRegra({
        id: "r2",
        nome: "Documento",
        ehObrigatoria: true,
        estaAtiva: true,
        minutosAntes: 20,
        minutosDepois: 10,
      }),
    ]
    const erros = validarRegras(regras)
    const erroConflito = erros.find((e) => e.mensagem.includes("Conflito de Janela Crítica"))
    expect(erroConflito).toBeUndefined()
  })

  it("nao sinaliza conflito entre regras nao obrigatorias", () => {
    const regras = [
      criarRegra({
        id: "r1",
        nome: "QR Code",
        ehObrigatoria: false,
        estaAtiva: true,
        minutosAntes: 30,
        minutosDepois: 15,
      }),
      criarRegra({
        id: "r2",
        nome: "Documento",
        ehObrigatoria: false,
        estaAtiva: true,
        minutosAntes: 20,
        minutosDepois: 10,
      }),
    ]
    const erros = validarRegras(regras)
    const erroConflito = erros.find((e) => e.mensagem.includes("Conflito"))
    expect(erroConflito).toBeUndefined()
  })

  it("valida que o nome da regra e obrigatorio", () => {
    const regras = [criarRegra({ nome: "", estaAtiva: true })]
    const erros = validarRegras(regras)
    expect(erros.some((e) => e.mensagem.includes("nome da regra"))).toBe(true)
  })

  it("valida que minutosAntes nao pode ser negativo", () => {
    const regras = [criarRegra({ minutosAntes: -5, estaAtiva: true })]
    const erros = validarRegras(regras)
    expect(erros.some((e) => e.mensagem.includes("negativo"))).toBe(true)
  })

  it("valida que minutosDepois nao pode ser negativo", () => {
    const regras = [criarRegra({ minutosDepois: -10, estaAtiva: true })]
    const erros = validarRegras(regras)
    expect(erros.some((e) => e.mensagem.includes("negativo"))).toBe(true)
  })

  it("valida que a janela deve ter ao menos 1 minuto", () => {
    const regras = [criarRegra({ minutosAntes: 0, minutosDepois: 0, estaAtiva: true })]
    const erros = validarRegras(regras)
    expect(erros.some((e) => e.mensagem.includes("ao menos 1 minuto"))).toBe(true)
  })

  it("ignora validacao para regras inativas", () => {
    const regras = [
      criarRegra({ id: "r1", estaAtiva: true, nome: "Ativa" }),
      criarRegra({ id: "r2", estaAtiva: false, nome: "", minutosAntes: -5 }),
    ]
    const erros = validarRegras(regras)
    expect(erros).toHaveLength(0)
  })

  it("detecta multiplos erros de validacao para a mesma regra", () => {
    const regras = [
      criarRegra({
        nome: "",
        minutosAntes: 0,
        minutosDepois: 0,
        estaAtiva: true,
      }),
    ]
    const erros = validarRegras(regras)
    expect(erros.length).toBeGreaterThanOrEqual(2)
  })

  it("detecta conflito de janela critica com 3 regras obrigatorias sem intersecao comum", () => {
    // A: minutosAntes=0, minutosDepois=5  => janela [0, +5]
    // B: minutosAntes=10, minutosDepois=1 => janela [-10, +1]
    // C: minutosAntes=5, minutosDepois=0  => janela [-5, 0]
    // Intersecao: max(0,-10,-5)=0, min(5,1,0)=0 => [0,0] vazia!
    const regras = [
      criarRegra({
        id: "r1",
        nome: "Regra A",
        ehObrigatoria: true,
        estaAtiva: true,
        minutosAntes: 0,
        minutosDepois: 5,
      }),
      criarRegra({
        id: "r2",
        nome: "Regra B",
        ehObrigatoria: true,
        estaAtiva: true,
        minutosAntes: 10,
        minutosDepois: 1,
      }),
      criarRegra({
        id: "r3",
        nome: "Regra C",
        ehObrigatoria: true,
        estaAtiva: true,
        minutosAntes: 5,
        minutosDepois: 0,
      }),
    ]
    const erros = validarRegras(regras)
    const erroConflito = erros.find((e) => e.mensagem.includes("Conflito de Janela Crítica"))
    expect(erroConflito).toBeDefined()
  })
})
