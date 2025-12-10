import { HttpException, HttpStatus } from "@nestjs/common";
import { AppException } from "./app.exception";

export class DadosNaoEncontradosException extends AppException { 

    constructor(texto: string, cause: string = null, url: string = null) {
      super(HttpStatus.NO_CONTENT, texto, cause, url);
    }

}