import { Injectable, Scope } from "@nestjs/common";

/**
 * Objeto de request para variaveis de ambiente por cliente.
 */
@Injectable({ scope: Scope.REQUEST })
export class AmbientePorClienteRequest {

    public variaveis;

    constructor() {
        this.variaveis = {};
    }

}