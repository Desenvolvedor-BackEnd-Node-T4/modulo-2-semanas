import type { Request, Response } from 'express'
import type { AtualizarTarefa, NovaTarefa, SubstituirTarefa } from '../../types/tarefas.js'
import { Tarefa } from '../../entities/Tarefa.js'
import { AppDataSource } from '../../data-source.js';
import { AppError } from '../../middlewares/erros.js';
import { lerId } from '../../utils/lerId.js';

const repo = AppDataSource.getRepository(Tarefa)

type ReqId = Request<{ id:string }>
type ReqFiltro = Request<{}, {}, {}, {concluida?: string}>
type ReqCriar = Request<{}, {}, NovaTarefa>
type ReqAtualizar = Request<{ id:string }, {}, AtualizarTarefa>
type ReqSubstituir = Request<{id:string}, {}, SubstituirTarefa>

// GET /tarefas?concluida=true
export async function listar(req: ReqFiltro, res: Response<Tarefa[]>){
    const { concluida } = req.query
    if (concluida === undefined) return res.json(await repo.find())
    const filtro = concluida === 'true'
    res.json(await repo.findBy({ concluida: filtro }))
}

// GET /tarefas/:id
export async function buscarPorId(req: ReqId, res: Response){
    const id = lerId(req.params.id)
    const tarefa =  await repo.findOneBy({ id })
    if(!tarefa) {
        throw new AppError('Tarefa não encontrada', 404)
    }
    res.json(tarefa)
   
}

// POST /tarefas
export async function criar(req: ReqCriar, res: Response){
    const { titulo } = req.body ?? {}
    if (!titulo){
        return res.status(400)
            .json({erro: 'título é obrigatório'})
    }
    const novaTarefa: Tarefa = await repo.create({ titulo: titulo.trim() })
    await repo.save(novaTarefa)
    res.status(201).json(novaTarefa)
}

// PATCH /tarefas/:id
export async function atualizar(req: ReqAtualizar, res: Response){
    const id = Number(req.params.id)

    const atual = tarefas[i]
    if (!atual) return res.status(404).json(NAO_ENC)
    tarefas[i] = {...atual, ...req.body, id}
    res.json(tarefas[i]) 
}

// DELETE /tarefas/:id
export function remover(req: ReqId, res: Response){
    const id = Number(req.params.id)
    if(!tarefas.some((t) => t.id === id)) return res.status(404).json(NAO_ENC)
    tarefas.splice(tarefas.findIndex((t) => t.id === id), 1)
    res.sendStatus(204)
}