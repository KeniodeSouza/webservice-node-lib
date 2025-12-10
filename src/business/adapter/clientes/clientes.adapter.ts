import { Injectable } from "@nestjs/common";
import { ConexaoAdapter } from "../conexao.adapter";
import { Resposta } from "../../../controller/responses/resposta";
import { AmbienteService } from "../../../business/ambiente.service";
import { LogService } from "../../../business/log.service";

@Injectable()
export class ClientesAdapter {

    constructor(private ambienteService: AmbienteService, private conexaoAdapter: ConexaoAdapter, private logService: LogService) {}

    public async retornarAmbienteProjetoPorId(uuid: string, projeto: string = null): Promise<any[]> {
        if(projeto == null){
            projeto = process.env.CLIENTE_SERVICO;
        }

        const ambiente = this.ambienteService.getAmbiente();
        const url = process.env.WEBSERVICE_CLIENTE+'/ambiente/filtrar?ambiente='+ambiente+'&sistema='+projeto+'&uuid='+uuid;
        const resposta: Resposta = await this.conexaoAdapter.sendGetCliente(url);
        return resposta.lista[0];
    }
    
    public async retornarAmbienteProjetoPorDominio(dominio: string, projeto: string = null): Promise<any[]> {
        if(projeto == null){
            projeto = process.env.CLIENTE_SERVICO;
        }

        const ambiente = this.ambienteService.getAmbiente();
        const url = process.env.WEBSERVICE_CLIENTE+'/ambiente/filtrar?ambiente='+ambiente+'&sistema='+projeto+'&dominio='+dominio;
        const resposta: Resposta = await this.conexaoAdapter.sendGetCliente(url);
        return resposta.lista[0];
    }

}