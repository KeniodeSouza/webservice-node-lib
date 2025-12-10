import { HttpException, HttpStatus } from "@nestjs/common";
import { AppException } from "./app.exception";

export class AcessoNegadoException extends AppException { 

    constructor(texto: string, cause: string = null, url: string = null) {
      super(HttpStatus.UNAUTHORIZED, texto, cause, url);
    }

}