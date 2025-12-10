/**
 * Objeto de resposta padrao de todos os serviços (contrato)
 */
export class Resposta {
    constructor(
      public mensagem: string,
      public lista: any[] = [],
      public paginacao?: Paginacao,
      public status?: StatusResposta
    ) {  }
}

export class Paginacao {
  constructor(
    public proxima: number,
    public ultimaPagina: number,
    public anterior: number,
    public total: number,
  ) {}
}

export class StatusResposta {
  constructor(
    public success: boolean,
    public statusCode: number,
    public url: string,
    public detail: string,
  ) {} 
}
