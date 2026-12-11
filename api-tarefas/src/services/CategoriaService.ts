import type { Repository } from "typeorm";
import type { Categoria } from "../entities/Categoria.js";
import type { Tarefa } from "../entities/Tarefa.js";
import { Conflito, NaoEncontrado } from "../errors/negocio.js";

export class CategoriaService{
    constructor(
        private readonly categorias: Repository<Categoria>,
        private readonly tarefas: Repository<Tarefa>
    ){}

    async listar(): Promise<Categoria[]>{
        return await this.categorias.find({ order: { nome: 'ASC' }})
    }

    async criar(nome: string): Promise<Categoria>{
        const nomeTratado = nome.trim()

        await this.garantirNomeUnico(nomeTratado)

        return this.categorias.save(this.categorias.create({ nome: nomeTratado }))
    }

    async listarTarefas(id: number): Promise<Tarefa[]>{
        await this.garantirExistencia(id)

        return this.tarefas.find({
            where: { categoria: { id } },
            order: { id: 'ASC' }
        })
    }

    async remover(id: number): Promise<void>{
        await this.garantirExistencia(id)
        await this.impedirRemocaoComPendentes(id)

        await this.categorias.delete({ id })
    }

    private async garantirExistencia(id: number): Promise<void>{
        if(!(await this.categorias.existsBy({ id }))){
            throw new NaoEncontrado('Categoria não encontrada')
        }
    }

    //Regra 01: nome da categoria deverá ser único
    private async garantirNomeUnico(nome: string): Promise<void>{
        if(await this.categorias.existsBy({ nome })){
            throw new Conflito('Já existe uma categoria com esse nome')
        }
    }

    //Regra 02: categoria com tarefas pendentes não pode ser removida
    private async impedirRemocaoComPendentes(id: number): Promise<void>{
        const pendentes = await this.tarefas.countBy({ categoria: { id }, concluida: false })
        if(pendentes > 0){
            throw new Conflito(`Categoria possui ${pendentes} tarefa(s) pendente(s) e não pode ser removida`)
        }
    }
}
