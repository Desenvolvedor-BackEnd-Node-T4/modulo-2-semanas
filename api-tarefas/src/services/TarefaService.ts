import { ILike, type Repository } from "typeorm";
import type { Tarefa } from "../entities/Tarefa.js";
import type { Categoria } from "../entities/Categoria.js";
import type { AtualizarTarefa, FiltroTarefas, NovaTarefa, RespostaPaginada, SubstituirTarefa } from "../types/tarefas.js";
import { AppError, naoEncontrado } from "../middlewares/erros.js";
import { NaoEncontrado } from "../errors/negocio.js";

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

    async criar(dados: NovaTarefa): Promise<Tarefa>{
        const titulo = dados.titulo.trim()
        const categoria = dados.categoriaId ? await this.buscarCategoria(dados.categoriaId) : null

        return this.tarefas.save(this.tarefas.create({ titulo, categoria }))
    }

    async substituir(id: number, dados: SubstituirTarefa): Promise<Tarefa>{
        const tarefa = await this.buscarPorId(id)
        tarefa.titulo = dados.titulo.trim()
        tarefa.concluida = dados.concluida
        return this.tarefas.save(tarefa)
    }

    async atualizar(id: number, dados: AtualizarTarefa): Promise<Tarefa>{
        const tarefa = await this.buscarPorId(id)
        if (dados.titulo !== undefined) tarefa.titulo = dados.titulo.trim()
        if (dados.concluida !== undefined) tarefa.concluida = dados.concluida
        return this.tarefas.save(tarefa)
    }

    async remover(id: number): Promise<void>{
        const resultado = await this.tarefas.delete({ id })
        if (resultado.affected === 0){
            throw new NaoEncontrado('Tarefa não Encontrada')
        }
    }

    private async buscarCategoria(id: number){
        const categoria = await this.categorias.findOneBy({ id })
        if(!categoria){
            throw new NaoEncontrado('Categoria não encontrada')
        }

        return categoria
    }

}