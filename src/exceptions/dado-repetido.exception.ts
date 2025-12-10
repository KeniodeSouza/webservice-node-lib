import { HttpException, HttpStatus } from "@nestjs/common";
import { AppException } from "./app.exception";

export class DadoRepetidoException extends AppException { 

    constructor(texto: string, cause: string = null, url: string = null) {
      super(HttpStatus.CREATED, texto, cause, url);
    }

}