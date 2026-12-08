import type { Request, Response } from 'express'
import type { AtualizarTarefa, NovaTarefa, SubstituirTarefa, RespostaPaginada } from '../../types/tarefas.js'
import { AppError } from '../../middlewares/erros.js';
import { Tarefa } from '../../entities/Tarefa.js'
import { lerId } from '../../utils/lerId.js';
import { AppDataSource } from '../../data-source.js';
import { ILike } from 'typeorm';
import type { Categoria } from '../../entities/Categoria.js';

const repo = AppDataSource.getRepository(Tarefa)

type Query = { pagina?: string; limite?: string, concluida?: string, busca?: string}

type ReqId = Request<{ id: string }>
type ReqFiltro = Request<{}, {}, {}, Query>
type ReqCriar = Request<{}, {}, NovaTarefa>
type ReqAtualizar = Request<{ id: string }, {}, AtualizarTarefa>
type ReqSubstituir = Request<{ id: string }, {}, SubstituirTarefa>

// GET /tarefas?pagina=10&limite=10&concluida=true
export async function listar(req: ReqFiltro, res: Response<RespostaPaginada<Tarefa>>) {
    const pagina = Math.max(1, Number(req.query.pagina) ?? 1)
    const limite = Math.min(50, Math.max(1, Number(req.query.limite) ?? 10))
    const busca = req.query.busca?.trim()

    const [ dados, total ] = await repo.findAndCount({
        where: busca ? { titulo: ILike(`%${busca}%`)} : {},
        order: { id: 'ASC'},
        skip: (pagina - 1) * limite,
        take: limite
    })

    res.json({ dados, meta: { pagina, limite, total }})
            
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