import type { Request, Response } from 'express'
import type { AtualizarTarefa, NovaTarefa, SubstituirTarefa } from '../../types/tarefas.js'
import { Tarefa } from '../../entities/Tarefa.js'
import { AppDataSource } from '../../data-source.js';
import { AppError } from '../../middlewares/erros.js';
import { lerId } from '../../utils/lerId.js';
import type { Categoria } from '../../entities/Categoria.js';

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
    const { titulo, categoriaId } = req.body ?? {}
    if (!titulo){
        return res.status(400)
            .json({erro: 'título é obrigatório'})
    }
    const novaTarefa: Tarefa = repo.create({ 
        titulo: titulo.trim(),
        categoria: categoriaId ? { id: categoriaId } : null
    })
    await repo.save(novaTarefa)
    res.status(201).json(novaTarefa)
}

// PATCH /tarefas/:id
export async function atualizar(req: ReqAtualizar, res: Response){
    const tarefa = await repo.findOneBy({ id: lerId(req.params.id) })
    if(!tarefa){
        throw new AppError('Tarefa não encontrada', 404)
    }
    const { titulo, concluida, categoriaId } = req.body ?? {}
    if( titulo !== undefined ) tarefa.titulo = titulo.trim()
    if( concluida !== undefined ) tarefa.concluida = concluida
    if( categoriaId !== undefined ) tarefa.categoria = { id: categoriaId } as Categoria
    res.json(await repo.save(tarefa))
}

// DELETE /tarefas/:id
export async function remover(req: ReqId, res: Response){
    const resultado = await repo.delete({ id: lerId(req.params.id) })

    if(resultado.affected === 0){
        throw new AppError('Tarefa não encontrada', 404)
    }
    res.sendStatus(204)
}