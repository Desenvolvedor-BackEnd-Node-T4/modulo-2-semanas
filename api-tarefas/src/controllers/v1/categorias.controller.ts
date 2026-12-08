import { AppDataSource } from "../../data-source.js";
import { Categoria } from "../../entities/Categoria.js";
import { Tarefa } from "../../entities/Tarefa.js";
import type { Request, Response } from 'express'
import { AppError } from "../../middlewares/erros.js";
import { lerId } from "../../utils/lerId.js";


const repo = AppDataSource.getRepository(Categoria)
const tarefaRepo = AppDataSource.getRepository(Tarefa)

export async function listar(req: Request, res: Response<Categoria[]>){
    res.json(await repo.find({ order: { nome: 'ASC' } }))
}

export async function criar(req: Request<{}, {}, { nome: unknown }>, res: Response){
    const { nome } = req.body

    if(typeof nome !== 'string' || nome.trim() === ''){
        throw new AppError('nome é obrigatório', 400)
    }

    const categoria = await repo.save(repo.create({ nome: nome.trim() }))
    res.status(201).json(categoria)
}

export async function listarTarefas(req: Request<{ id: string }>, res: Response<Tarefa[]>){
    const id = lerId(req.params.id)

    if(!(await repo.existsBy({ id }))){
        throw new AppError('categoria não encontrada', 404)
    }

    const tarefas = await tarefaRepo.find({
        where: { categoria: { id } },
        order: { id: 'ASC' }
    })

    res.json(tarefas)
}

export async function deletar(req: Request<{ id: string }>, res: Response){
    const resultado = await repo.delete({ id: lerId(req.params.id) })

    if(resultado.affected === 0){
        throw new AppError('Tarefa não encontrada', 404)
    }
    res.sendStatus(204)
}



