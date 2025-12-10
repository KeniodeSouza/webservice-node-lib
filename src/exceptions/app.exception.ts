import { HttpException, HttpStatus } from "@nestjs/common";

/**
 * Classe mae de todas as exceptions
 * Centraliza regras e a variavel url
 * Usado no handler para reconhecer exceptions da nossa aplicacao
 */
export class AppException extends HttpException { 

    public url: string;

    constructor(httpStatus: HttpStatus, texto: string, cause: string = null, url: string = null) {
      super(texto, httpStatus);

      this.url = url;
      if(cause != null){
        this.cause = new HttpException(cause, httpStatus);
      }
    }

}