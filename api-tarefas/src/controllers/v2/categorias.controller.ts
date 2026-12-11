import type { Request, Response } from 'express'
import type { Categoria } from "../../entities/Categoria.js";
import type { Tarefa } from "../../entities/Tarefa.js";
import type { CategoriaService } from "../../services/CategoriaService.js";
import { AppError } from "../../middlewares/erros.js";
import { lerId } from "../../utils/lerId.js";

type ReqId = Request<{ id: string }>
type ReqCriar = Request<{}, {}, { nome?: unknown }>

export class CategoriaController{
    constructor(private readonly categoriaService: CategoriaService){}

    // Arrow functions mantêm o `this` ao passar o método direto para o router

    // GET /categorias
    listar = async (_req: Request, res: Response<Categoria[]>) => {
        res.json(await this.categoriaService.listar())
    }

    // POST /categorias
    criar = async (req: ReqCriar, res: Response) => {
        const { nome } = req.body ?? {}

        if(typeof nome !== 'string' || nome.trim() === ''){
            throw new AppError('nome é obrigatório', 400)
        }

        res.status(201).json(await this.categoriaService.criar(nome))
    }

    // GET /categorias/:id/tarefas
    listarTarefas = async (req: ReqId, res: Response<Tarefa[]>) => {
        const id = lerId(req.params.id)
        res.json(await this.categoriaService.listarTarefas(id))
    }

    // DELETE /categorias/:id
    remover = async (req: ReqId, res: Response) => {
        const id = lerId(req.params.id)
        await this.categoriaService.remover(id)
        res.sendStatus(204)
    }
}
