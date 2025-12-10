import { HttpException, HttpStatus } from "@nestjs/common";
import { AppException } from "./app.exception";

export class ConexaoException extends AppException { 

    constructor(texto: string, cause: string = null, url: string = null) {
      super(HttpStatus.INTERNAL_SERVER_ERROR, texto, cause, url);
    }

}