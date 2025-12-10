export class Health {

    constructor(
      public tipo: string,
      public servico: string,
      public descricao: string,
      public ativo: boolean = false,
      public sucesso: boolean = false,
      public mensagem: string = ''
    ) {  }
  
  }