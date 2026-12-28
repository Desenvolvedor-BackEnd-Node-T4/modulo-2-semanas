import { TarefaController } from "./controllers/v2/tarefas.controller.js";
import { CategoriaController } from "./controllers/v2/categorias.controller.js";
import { AppDataSource } from "./data-source.js";
import { Categoria } from "./entities/Categoria.js";
import { Tarefa } from "./entities/Tarefa.js";
import { TarefaService } from "./services/TarefaService.js";
import { CategoriaService } from "./services/CategoriaService.js";

const tarefaRepo = AppDataSource.getRepository(Tarefa)
const categoriaRepo = AppDataSource.getRepository(Categoria)

const tarefaService = new TarefaService(tarefaRepo, categoriaRepo)
const categoriaService = new CategoriaService(categoriaRepo, tarefaRepo)

export const tarefaController = new TarefaController(tarefaService)
export const categoriaController = new CategoriaController(categoriaService)