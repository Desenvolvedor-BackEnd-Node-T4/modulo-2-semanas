import { Router } from "express";
import { categoriaController } from '../../container.js'

const router = Router()

router.get('/', categoriaController.listar)
router.post('/', categoriaController.criar)
router.get('/:id/tarefas', categoriaController.listarTarefas)
router.delete('/:id', categoriaController.remover)

export default router
