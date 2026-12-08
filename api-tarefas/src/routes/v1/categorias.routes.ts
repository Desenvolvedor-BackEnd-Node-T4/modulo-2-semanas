import { Router } from "express";
import * as ctrl from '../../controllers/v1/categorias.controller.js'

const router = Router()

router.get('/', ctrl.listar)
router.post('/', ctrl.criar)
router.post('/:id/tarefas', ctrl.listarTarefas)
router.delete('/:id', ctrl.deletar)

export default router