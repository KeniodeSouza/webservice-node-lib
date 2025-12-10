import { HttpException, HttpStatus } from "@nestjs/common";
import { AppException } from "./app.exception";

export class ValidacaoException extends AppException { 

    constructor(texto: string, cause: string = null, url: string = null) {
      super(HttpStatus.UNPROCESSABLE_ENTITY, texto, cause, url);
    }

}