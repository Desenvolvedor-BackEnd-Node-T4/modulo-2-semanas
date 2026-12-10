import { ILike, type Repository } from "typeorm";
import type { Tarefa } from "../entities/Tarefa.js";
import type { Categoria } from "../entities/Categoria.js";
import type { FiltroTarefas, RespostaPaginada } from "../types/tarefas.js";
import { AppError, naoEncontrado } from "../middlewares/erros.js";

export class TarefaService{
    private readonly tarefas: Repository<Tarefa>
    private readonly categorias: Repository<Categoria>

    constructor(tarefas: Repository<Tarefa>, categorias: Repository<Categoria>){
        this.tarefas = tarefas
        this.categorias = categorias
    }

    async listar(filtro: FiltroTarefas = {}, pagina: number, limite: number): Promise<RespostaPaginada<Tarefa>>{
        const where = {
            ...(filtro.titulo ? { titulo: ILike(`%${filtro.titulo}%`) } : {}),
            ...(filtro.concluida != null ? { concluida: filtro.concluida } : {})
        }

        const [ dados, total ] =  await this.tarefas.findAndCount({
                                                                        where,
                                                                        order: { id: 'ASC'},
                                                                        skip: (pagina - 1) * limite,
                                                                        take: limite
                                                                    })

        return { dados, meta: { pagina, limite, total } }
    }

    async buscarPorId(id: number): Promise<Tarefa>{
        const tarefa = await this.tarefas.findOne({
            where: { id },
            relations: { categoria: true }
        })

        if (!tarefa) throw new NaoEncontrado('Tarefa não encontrado')
        return tarefa
    }

    // TODO: Implementar métodos das demais operações CRUD
}