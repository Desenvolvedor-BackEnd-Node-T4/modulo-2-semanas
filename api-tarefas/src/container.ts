import { TarefaController } from "./controllers/v2/tarefas.controller.js";
import { AppDataSource } from "./data-source.js";
import { Categoria } from "./entities/Categoria.js";
import { Tarefa } from "./entities/Tarefa.js";
import { TarefaService } from "./services/TarefaService.js";

const tarefaRepo = AppDataSource.getRepository(Tarefa)
const categoriaRepo = AppDataSource.getRepository(Categoria)

const tarefaService = new TarefaService(tarefaRepo, categoriaRepo)

export const tarefaController = new TarefaController(tarefaService)