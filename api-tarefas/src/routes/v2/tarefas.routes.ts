import { Router } from 'express'
import { tarefaController } from '../../container.js'
import { validarTarefa } from '../../middlewares/validarTarefa.js'

const router = Router()

router.get('/', tarefaController.listar)
router.get('/:id', tarefaController.buscarPorId)
router.post('/', validarTarefa, tarefaController.criar)
router.patch('/:id', tarefaController.atualizar)
router.delete('/:id', tarefaController.remover)

export default router