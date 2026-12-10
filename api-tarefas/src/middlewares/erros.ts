import type { Request, Response, NextFunction } from 'express'
import { QueryFailedError } from 'typeorm';
import { Conflito, NaoEncontrado, RegraViolada } from '../errors/negocio.js';

const VIOLACAO_UNICA = '23505'
const VIOLACAO_FK = '23503'

export class AppError extends Error{
    status: number
    constructor(mensagem: string, status = 400){
        super(mensagem)
        this.status = status
    }
}

export function naoEncontrado(req: Request, res: Response){
    res.status(404).json({ erro: 'Rota não encontrada'})
}

export function tratarErros(err: unknown, req: Request, res: Response, _next: NextFunction){
        if (err instanceof AppError){
            return res.status(err.status).json({ erro: err.message})
        }

        // erro de negócio --> status HTTP
        if (err instanceof NaoEncontrado){
            return res.status(404).json({ erro: err.message})
        }
        if (err instanceof Conflito){
            return res.status(404).json({ erro: err.message})
        }
        if (err instanceof RegraViolada){
            return res.status(404).json({ erro: err.message})
        }

        if( err instanceof QueryFailedError){
            const { code } = err.driverError as { code?: string }
            if( code === VIOLACAO_UNICA ){
                return res.status(409).json({ erro: 'Registro duplicado'})
            }
            if( code === VIOLACAO_FK ){
                return res.status(400).json({ erro: 'Referência inválida'})
            }
        }
        console.error(err)
        return res.status(500).json({ erro: 'Erro interno'})
}