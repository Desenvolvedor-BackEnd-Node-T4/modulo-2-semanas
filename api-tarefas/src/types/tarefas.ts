import type { Tarefa } from "../entities/Tarefa.js";

export interface RespostaPaginada<T> {
    dados: T[],
    meta: {
        pagina: number
        limite: number
        total: number
    }
}

export type NovaTarefa = Pick<Tarefa, 'titulo'> & { categoriaId?: number}

export type AtualizarTarefa = Partial<Pick<Tarefa, 'titulo' | 'concluida'>> & { categoriaId?: number | null }

export type SubstituirTarefa = Pick<Tarefa, 'titulo' | 'concluida'> & { categoriaId?: number}

export type FiltroTarefas = { titulo?: string, concluida?: boolean}
