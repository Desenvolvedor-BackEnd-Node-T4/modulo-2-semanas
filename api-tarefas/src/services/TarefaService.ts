import { ILike, IsNull, Not, type Repository } from "typeorm";
import type { Tarefa } from "../entities/Tarefa.js";
import type { Categoria } from "../entities/Categoria.js";
import type { AtualizarTarefa, FiltroTarefas, NovaTarefa, RespostaPaginada, SubstituirTarefa } from "../types/tarefas.js";
import { Conflito, NaoEncontrado, RegraViolada } from "../errors/negocio.js";
import type { FindOptionsWhere } from "typeorm";

export class TarefaService{
    constructor(
        private readonly tarefas: Repository<Tarefa>,
        private readonly categorias: Repository<Categoria>){}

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

        await this.garantirTituloUnico(titulo, categoria?.id ?? null)

        return this.tarefas.save(this.tarefas.create({ titulo, categoria }))
    }

    async substituir(id: number, dados: SubstituirTarefa): Promise<Tarefa>{
        const tarefa = await this.buscarPorId(id)
        const titulo = dados.titulo.trim()

        this.impedirReabertura(tarefa, dados.concluida)
        await this.garantirTituloUnico(titulo, tarefa.categoria?.id ?? null, id)

        tarefa.titulo = titulo
        tarefa.concluida = dados.concluida
        return this.tarefas.save(tarefa)
    }

    async atualizar(id: number, dados: AtualizarTarefa): Promise<Tarefa>{
    const tarefa = await this.buscarPorId(id)

    const titulo = dados.titulo !== undefined ? dados.titulo.trim() : tarefa.titulo

    // undefined: não mexe | null: remove | número: move
    let categoria = tarefa.categoria
    if (dados.categoriaId !== undefined) {
        categoria = dados.categoriaId === null ? null : await this.buscarCategoria(dados.categoriaId)
    }

    const mudouTitulo = titulo !== tarefa.titulo
    const mudouCategoria = (categoria?.id ?? null) !== (tarefa.categoria?.id ?? null)
    if (mudouTitulo || mudouCategoria) {
        await this.garantirTituloUnico(titulo, categoria?.id ?? null, id)
    }

    if (dados.concluida !== undefined) {
        this.impedirReabertura(tarefa, dados.concluida)
        tarefa.concluida = dados.concluida
    }

    tarefa.titulo = titulo
    tarefa.categoria = categoria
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

    // Regra 1: título único na categoria
    private async garantirTituloUnico(titulo: string, categoriaId: number | null, ignorarId?: number): Promise<void>{
        const where: FindOptionsWhere<Tarefa> = { titulo, categoria: categoriaId === null ? IsNull() : { id : categoriaId }}

        if (ignorarId !== undefined) where.id = Not(ignorarId)

        const existe = await this.tarefas.existsBy(where)
        if(existe){
            throw new Conflito('Já existe uma tarefa com esse título nesta categoria')
        }
    }

    //Regra 2: tarefa concluída não reabre
    private impedirReabertura(tarefa: Tarefa, concluida: boolean): void{
        if (tarefa.concluida && !concluida){
            throw new RegraViolada('Tarefa concluída não pode ser reaberta')
        }
    }

}