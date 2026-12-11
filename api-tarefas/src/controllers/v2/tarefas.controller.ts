import type { Request, Response } from 'express'
import type { AtualizarTarefa, NovaTarefa, SubstituirTarefa, RespostaPaginada } from '../../types/tarefas.js'
import { AppError } from '../../middlewares/erros.js';
import { Tarefa } from '../../entities/Tarefa.js'
import { lerId } from '../../utils/lerId.js';
import { AppDataSource } from '../../data-source.js';
import { ILike } from 'typeorm';
import type { Categoria } from '../../entities/Categoria.js';
import type { TarefaService } from '../../services/TarefaService.js';


type Query = { pagina?: string; limite?: string, concluida?: string, busca?: string}

type ReqId = Request<{ id: string }>
type ReqFiltro = Request<{}, {}, {}, Query>
type ReqCriar = Request<{}, {}, NovaTarefa>
type ReqAtualizar = Request<{ id: string }, {}, AtualizarTarefa>
type ReqSubstituir = Request<{ id: string }, {}, SubstituirTarefa>

export class TarefaController{
    private readonly tarefaService: TarefaService

    constructor(tarefa: TarefaService){
        this.tarefaService = tarefa
    }

    // GET /tarefas?pagina=10&limite=10&concluida=true
    async listar(req: ReqFiltro, res: Response<RespostaPaginada<Tarefa>>) {
        const pagina = Math.max(1, Number(req.query.pagina) ?? 1)
        const limite = Math.min(50, Math.max(1, Number(req.query.limite) ?? 10))
        const busca = req.query.busca?.trim()

        if (typeof req.query.concluida !== 'boolean'){
            throw new AppError('concluida deve ser boolean', 400)
        }

        const concluida = req.query.concluida

        res.json(await this.tarefaService.listar({titulo: busca, concluida: concluida}, pagina, limite))
                
    }

    // GET /tarefas/:id
    async buscarPorId(req: ReqId, res: Response){
        const id = lerId(req.params.id)
       
        res.json(await this.tarefaService.buscarPorId(id))
    }

    // POST /tarefas
    async criar(req: ReqCriar, res: Response){
        const { titulo, categoriaId } = req.body ?? {}
        if (!titulo){
            throw new AppError('titulo é obrigatório', 400)
        }

        res.status(201).json(await this.tarefaService.criar({ titulo, categoriaId }))
    }

    // PATCH /tarefas/:id
    async  atualizar(req: ReqAtualizar, res: Response){
        const id = lerId(req.params.id)
        const { titulo, concluida, categoriaId } = req.body ?? {}

       res.json(await this.tarefaService.atualizar(id, {titulo, concluida, categoriaId}))
    }

    // DELETE /tarefas/:id
    async remover(req: ReqId, res: Response){
        const id = lerId(req.params.id)
        await this.tarefaService.remover(id)

        res.sendStatus(204)
    }
}