import { HttpException, HttpStatus } from "@nestjs/common";
import { AppException } from "./app.exception";

export class CriadoSucessoException extends AppException { 

    constructor(texto: string, cause: string = null, url: string = null) {
      super(HttpStatus.CREATED, texto, cause, url);
    }

}