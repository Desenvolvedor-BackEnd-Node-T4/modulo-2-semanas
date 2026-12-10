export class ErroDeNegocio extends Error {}

export class NaoEncontrado extends ErroDeNegocio {}
export class Conflito extends ErroDeNegocio {}
export class RegraViolada extends ErroDeNegocio {}