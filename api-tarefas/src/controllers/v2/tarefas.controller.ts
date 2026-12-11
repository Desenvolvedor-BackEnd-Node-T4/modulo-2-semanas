import type { Request, Response } from 'express'
import type { AtualizarTarefa, NovaTarefa, SubstituirTarefa, RespostaPaginada } from '../../types/tarefas.js'
import { AppError } from '../../middlewares/erros.js';
import type { Tarefa } from '../../entities/Tarefa.js'
import { lerId } from '../../utils/lerId.js';
import type { TarefaService } from '../../services/TarefaService.js';


type Query = { pagina?: string; limite?: string, concluida?: string, busca?: string}

type ReqId = Request<{ id: string }>
type ReqFiltro = Request<{}, {}, {}, Query>
type ReqCriar = Request<{}, {}, NovaTarefa>
type ReqAtualizar = Request<{ id: string }, {}, AtualizarTarefa>
type ReqSubstituir = Request<{ id: string }, {}, SubstituirTarefa>

// Converte o valor da query em inteiro; usa o padrão quando ausente ou inválido
function lerInteiro(valor: string | undefined, padrao: number): number{
    const numero = Number(valor)
    return valor !== undefined && Number.isInteger(numero) ? numero : padrao
}

// Query string sempre chega como texto: converte 'true'/'false' em boolean
function lerBoolean(valor: string | undefined): boolean | undefined{
    if (valor === undefined) return undefined
    if (valor === 'true') return true
    if (valor === 'false') return false
    throw new AppError('concluida deve ser true ou false', 400)
}

export class TarefaController{

    constructor(private readonly tarefaService: TarefaService){}

    // Arrow functions mantêm o `this` ao passar o método direto para o router

    // GET /tarefas?pagina=1&limite=10&concluida=true&busca=texto
    listar = async (req: ReqFiltro, res: Response<RespostaPaginada<Tarefa>>) => {
        const pagina = Math.max(1, lerInteiro(req.query.pagina, 1))
        const limite = Math.min(50, Math.max(1, lerInteiro(req.query.limite, 10)))
        const busca = req.query.busca?.trim() || undefined
        const concluida = lerBoolean(req.query.concluida)

        res.json(await this.tarefaService.listar({ titulo: busca, concluida }, pagina, limite))
    }

    // GET /tarefas/:id
    buscarPorId = async (req: ReqId, res: Response) => {
        const id = lerId(req.params.id)

        res.json(await this.tarefaService.buscarPorId(id))
    }

    // POST /tarefas
    criar = async (req: ReqCriar, res: Response) => {
        const { titulo, categoriaId } = req.body ?? {}
        if (!titulo){
            throw new AppError('titulo é obrigatório', 400)
        }

        res.status(201).json(await this.tarefaService.criar({ titulo, categoriaId }))
    }

    // PATCH /tarefas/:id
    atualizar = async (req: ReqAtualizar, res: Response) => {
        const id = lerId(req.params.id)
        const { titulo, concluida, categoriaId } = req.body ?? {}

        res.json(await this.tarefaService.atualizar(id, { titulo, concluida, categoriaId }))
    }

    // DELETE /tarefas/:id
    remover = async (req: ReqId, res: Response) => {
        const id = lerId(req.params.id)
        await this.tarefaService.remover(id)

        res.sendStatus(204)
    }
}
