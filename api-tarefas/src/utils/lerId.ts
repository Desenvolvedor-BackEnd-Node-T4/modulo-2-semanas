import { AppError } from "../middlewares/erros.js";

export function lerId(valor: string){
    const id = Number(valor)
    const valido = Number.isInteger(id) && id > 0
    if(!valido) throw new AppError('Id inválido', 400)
    return id
}