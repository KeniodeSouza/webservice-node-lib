import { Inject, Injectable, Scope } from "@nestjs/common";
import { LogService } from "../log.service";
import { ConexaoAdapter } from "./conexao.adapter";
import { AmbienteService } from "../ambiente.service";
import { Resposta } from "../../controller/responses/resposta";
import { ControllerUtil } from "../../controller/controller.util";
import { REQUEST } from "@nestjs/core";
import { FastifyRequest, FastifyReply } from 'fastify';
import { AutenticacaoRequestSession } from "../../controller/requests/autenticacao.session";

@Injectable({ scope: Scope.REQUEST })
export class AuditoriaAdapter {

  constructor(private ambienteService: AmbienteService,
              private conexaoAdapter: ConexaoAdapter,
              private controllerUtil: ControllerUtil,
              @Inject(REQUEST) private readonly request: FastifyRequest,
              protected logService: LogService) {}

  public async logAuditEntidade(entidade: string, operacao: string, dadoAntigo: any, dadoNovo: any): Promise<any[]> {
    try{
      const sistema = this.ambienteService.get('CLIENTE_SERVICO');
      const usuarioLogado: AutenticacaoRequestSession = await this.controllerUtil.getUsuarioLogadoSessionOuHeader(this.request);
      const url = this.ambienteService.get('WEBSERVICE_LOG_AUDITORIA') + `/auditoria/entidade`;
      
      const dados = {
        'entidade': entidade,
        'operacao': operacao,
        'dadoAnterior': dadoAntigo,
        'dado': dadoNovo,
        'dataOperacao': new Date(),
        'sistema': sistema,
        'usuarioLogado': {
            'matricula': usuarioLogado.matricula,
            'nome': usuarioLogado.nome,
            'nomeCompleto': usuarioLogado.nomeCompleto,
            'nomePerfil': usuarioLogado.nomePerfil,
            'uor': usuarioLogado.uor,
            'localidade': usuarioLogado.localidade,
            'uf': usuarioLogado.uf,
            'ramal': usuarioLogado.ramal,
            'extensionUuid': usuarioLogado.extensionUuid
          } as AutenticacaoRequestSession
      };

      const resposta: Resposta = await this.conexaoAdapter.sendPost(url, '', {}, dados);
      return resposta.lista;
    }catch(error) {
      //caso de erro de conexao nao faz nada
      return [];
    }
  }

  public async logAuditOperacao(operacao: string, dado: any): Promise<any[]> {
    try{
      const sistema = this.ambienteService.get('CLIENTE_SERVICO');
      const usuarioLogado: AutenticacaoRequestSession = await this.controllerUtil.getUsuarioLogadoSessionOuHeader(this.request);
      const url = this.ambienteService.get('WEBSERVICE_LOG_AUDITORIA') + `/auditoria/operacao`;
      
      const dados = {
        'operacao': operacao,
        'dado': dado,
        'dataOperacao': new Date(),
        'sistema': sistema,
        'usuarioLogado': {
            'matricula': usuarioLogado.matricula,
            'nome': usuarioLogado.nome,
            'nomeCompleto': usuarioLogado.nomeCompleto,
            'nomePerfil': usuarioLogado.nomePerfil,
            'uor': usuarioLogado.uor,
            'localidade': usuarioLogado.localidade,
            'uf': usuarioLogado.uf,
            'ramal': usuarioLogado.ramal,
            'extensionUuid': usuarioLogado.extensionUuid
          } as AutenticacaoRequestSession
      };

      const resposta: Resposta = await this.conexaoAdapter.sendPost(url, '', {}, dados);
      return resposta.lista;
    }catch(error) {
      //caso de erro de conexao nao faz nada
      return [];
    }
  }
}
