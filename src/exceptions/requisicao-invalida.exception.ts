import { HttpException, HttpStatus } from "@nestjs/common";
import { AppException } from "./app.exception";

export class RequisicaoInvalidaException extends AppException { 

    constructor(texto: string, cause: string = null, url: string = null) {
      super(HttpStatus.BAD_REQUEST, texto, cause, url);
    }

}