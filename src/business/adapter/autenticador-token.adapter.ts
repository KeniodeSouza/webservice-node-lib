import { Injectable } from "@nestjs/common";
import { ConexaoAdapter } from "./conexao.adapter";
import { AmbienteService } from "../ambiente.service";
import { Resposta } from "../../controller/responses/resposta";
import { LogService } from "../log.service";

@Injectable()
export class AutenticadorTokenAdapter {

    constructor(protected ambienteService: AmbienteService, protected conexaoAdapter: ConexaoAdapter, protected logService: LogService) {}

    public async validar(token: string): Promise<any[]> {
        const url = this.ambienteService.get('WEBSERVICE_AUTENTICADOR')+'/validar';
        const resposta: Resposta = await this.conexaoAdapter.sendGet(url, token);
        return resposta.lista;
    }

    public async getUsuario(token: string): Promise<any[]> {
        const url = this.ambienteService.get('WEBSERVICE_AUTENTICADOR')+'/validar';
        const resposta: Resposta = await this.conexaoAdapter.sendGet(url, token);
        return resposta.lista;
    }
    
    public async remover(token: string) {
        const url = this.ambienteService.get('WEBSERVICE_AUTENTICADOR')+'/remover';
        const resposta: Resposta = await this.conexaoAdapter.sendPost(url, token);
        return resposta.lista;
    }

}