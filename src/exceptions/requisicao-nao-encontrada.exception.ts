import { HttpException, HttpStatus } from "@nestjs/common";
import { AppException } from "./app.exception";

export class RequisicaoNaoEncontradaException extends AppException { 

    constructor(texto: string, cause: string = null, url: string = null) {
      super(HttpStatus.NOT_FOUND, texto, cause, url);
    }

}
