import { Inject, Injectable, Scope } from "@nestjs/common";
import { AmbienteService } from "../ambiente.service";
import { HttpService } from "@nestjs/axios";
import { catchError, firstValueFrom, Observable } from "rxjs";
import { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from "axios";
import { Resposta, StatusResposta } from "../../controller/responses/resposta";
import { ConexaoException } from "../../exceptions/conexao.exception";
import { AcessoNegadoException } from "../../exceptions/acesso-negado.exception";
import { DadosNaoEncontradosException } from "../../exceptions/dados-nao-encontrados.exception";
import { RequisicaoInvalidaException } from "../../exceptions/requisicao-invalida.exception";
import { ValidacaoException } from "../../exceptions/validacao.exception";
import { LogService } from "../log.service";
import { ValidacaoUtil } from "../validacao.util";
import { RequisicaoNaoEncontradaException } from "../../exceptions/requisicao-nao-encontrada.exception";
import { TipoAutenticacao } from "../enums/tipo-autenticacao.enum";
import { AutenticacaoRequestSession, AutenticacaoSession } from "../../controller/requests/autenticacao.session";
import { ControllerUtil } from "../../controller/controller.util";
import { RequestContextUtil } from "../../controller/request-context-util";
require('dotenv').config();

@Injectable({ scope: Scope.REQUEST })
export class ConexaoAdapter {

    constructor(
        private ambiente: AmbienteService,
        private http: HttpService,
        private validacaoUtil: ValidacaoUtil,
        private logService: LogService,
        private controllerUtil: ControllerUtil,
        private requestContextUtil: RequestContextUtil
      ) {}
    
    private async configurarUsuario(header: any) {
      if(this.requestContextUtil.getRequest()){
        const usuarioLogado: AutenticacaoRequestSession = await this.controllerUtil.getUsuarioLogadoSessionOuHeader(this.requestContextUtil.getRequest());
        if(usuarioLogado){
          header['x-user-app'] = JSON.stringify({
            'matricula': usuarioLogado.matricula,
            'nome': usuarioLogado.nome,
            'nomeCompleto': usuarioLogado.nomeCompleto,
            'nomePerfil': usuarioLogado.nomePerfil,
            'uor': usuarioLogado.uor,
            'localidade': usuarioLogado.localidade,
            'uf': usuarioLogado.uf,
            'ramal': usuarioLogado.ramal,
            'extensionUuid': usuarioLogado.extensionUuid
          } as AutenticacaoRequestSession);
        }
      }
      return header;
    }

    private configurarCliente(header: any) {
      header['x-cliente-uuid'] = this.ambiente.clienteId();
      return header;
    }

    private configurarToken(header: any, token: string) {
      if(token != ''){
        header['Authorization'] = 'Bearer '+token;
      }
      return header;
    }

    private configurarTokenBasic(header: any, token: string) {
      if(token != ''){
        header['Authorization'] = 'Basic '+token;
      }
      return header;
    }

    public configurarDominio(dominio: string){
      return {
        'x-domain-name': dominio
      }
    }

    public async sendGetTests(url: string): Promise<Resposta> {
      const resposta: { data: Resposta, status, statusText, config: InternalAxiosRequestConfig } = await firstValueFrom(
          this.http.get<Resposta>(url, {responseType: 'json'}).pipe(
            catchError((error: AxiosError) => {
              throw new ConexaoException('Erro na conexão '+url+', code: '+error.code+', mensagem: '+error.message);
            }),
          ),
      );

      if(resposta.status != 200 && resposta.status != 201) {
        throw new ConexaoException('Conexão não efetuada '+url+', code: '+resposta.status+', status: '+resposta.statusText);
      }

      return this.criarRespostaSucesso(resposta);
    }

    public async sendGetCliente(url: string): Promise<Resposta> {
      this.logService.verbose('sendGetCliente: '+ url);

      const resposta: { data: Resposta, status: number, statusText: string, config: InternalAxiosRequestConfig } = await firstValueFrom(
          this.http.get<Resposta>(url, {responseType: 'json'}).pipe(
            catchError((error: AxiosError) => {
              this.tratamentoResponse(error);
              throw new ConexaoException('Erro na conexão '+url+'. Verifique as configurações de rede.');
            }),
          ),
      );

      this.tratamentoResponse(resposta);
      return this.criarRespostaSucesso(resposta);
    }

    /**
     * Acao http GET para acessos externos.
     * Retorna os dados e status.
     * 
     * @param url string - URL para a requisição.
     * @param token string - Token de autenticação, padrão é uma string vazia.
     * @param header objeto - Cabeçalhos da requisição, padrão é um objeto vazio.
     * @param dados objeto - Dados para a requisição, padrão é um objeto vazio.
     * @param authorization TipoAutenticacao - Tipo de autenticação, padrão é `TipoAutenticacao.BEARER`.
     * @returns Promise<Resposta> - Promessa que resolve para um objeto do tipo `Resposta`, contendo os campos lista, mensage, paginacao e status.
     * @see Resposta - Interface que define a estrutura do objeto de retorno.
    */
    public async sendGet(url: string, token: string = '', header: any = {}, dados: any = {}, authorization = TipoAutenticacao.BEARER): Promise<Resposta> {
      this.logService.verbose('sendGet '+url);

      if(header == null) {
        header = {};
      }

      header = this.configurarCliente(header);
      header = await this.configurarUsuario(header);

      if(authorization == TipoAutenticacao.BASIC){
        header = this.configurarTokenBasic(header, token);
      } else {
        header = this.configurarToken(header, token);
      }

      this.logService.debug('sendGet header', header);
      const resposta: { data: Resposta, status: number, statusText: string, config: InternalAxiosRequestConfig} = await firstValueFrom(
          this.http.get<Resposta>(url, {headers: header, responseType: 'json', data: dados}).pipe(
            catchError((error: AxiosError) => {
              this.tratamentoResponse(error);
              throw new ConexaoException('Erro na conexão '+url+'. Verifique as configurações de rede.');
            }),
          ),
      );

      this.tratamentoResponse(resposta);
      return this.criarRespostaSucesso(resposta);
    }

    /**
     * Acao http POST para acessos externos.
     * Retorna os dados e status.
     * 
     * @param url string - URL para a requisição.
     * @param token string - Token de autenticação, padrão é uma string vazia.
     * @param header objeto - Cabeçalhos da requisição, padrão é um objeto vazio.
     * @param dados objeto - Dados para a requisição, padrão é um objeto vazio.
     * @param authorization TipoAutenticacao - Tipo de autenticação, padrão é `TipoAutenticacao.BEARER`.
     * @returns Promise<Resposta> - Promessa que resolve para um objeto do tipo `Resposta`, contendo os campos lista, mensage, paginacao e status.
     * @see Resposta - Interface que define a estrutura do objeto de retorno.
    */
    public async sendPost(url: string, token: string = '', header: any = {}, dados: any = {}, authorization = TipoAutenticacao.BEARER): Promise<Resposta> {
      this.logService.verbose('sendPost '+url);

      if(header == null) {
        header = {};
      }

      header = this.configurarCliente(header);
      header = await this.configurarUsuario(header);
      
      if(authorization == TipoAutenticacao.BASIC){
        header = this.configurarTokenBasic(header, token);
      } else {
        header = this.configurarToken(header, token);
      }

      this.logService.debug('sendPost header', header);
      const resposta: { data: Resposta, status: number, statusText: string, config: InternalAxiosRequestConfig } = await firstValueFrom(
          this.http.post<Resposta>(url, dados, {headers: header, responseType: 'json'}).pipe(
            catchError((error: AxiosError) => {
              this.tratamentoResponse(error);
              throw new ConexaoException('Erro na conexão '+url+'. Verifique as configurações de rede.');
            }),
          ),
      );
      
      this.tratamentoResponse(resposta);
      return this.criarRespostaSucesso(resposta);
    }

    /**
     * Acao http PUT para acessos externos.
     * Retorna os dados e status.
     * 
     * @param url string - URL para a requisição.
     * @param token string - Token de autenticação, padrão é uma string vazia.
     * @param header objeto - Cabeçalhos da requisição, padrão é um objeto vazio.
     * @param dados objeto - Dados para a requisição, padrão é um objeto vazio.
     * @param authorization TipoAutenticacao - Tipo de autenticação, padrão é `TipoAutenticacao.BEARER`.
     * @returns Promise<Resposta> - Promessa que resolve para um objeto do tipo `Resposta`, contendo os campos lista, mensage, paginacao e status.
     * @see Resposta - Interface que define a estrutura do objeto de retorno.
    */
    public async sendPut(url: string, token: string = '', header: any = {}, dados: any = {}, authorization = TipoAutenticacao.BEARER): Promise<Resposta> {
      this.logService.verbose('sendPut: '+ url);

      if(header == null) {
        header = {};
      }

      header = this.configurarCliente(header);
      header = await this.configurarUsuario(header);
      
      if(authorization == TipoAutenticacao.BASIC){
        header = this.configurarTokenBasic(header, token);
      } else {
        header = this.configurarToken(header, token);
      }

      this.logService.debug('sendPut header', header);
      const resposta: { data: Resposta, status: number, statusText: string, config: InternalAxiosRequestConfig } = await firstValueFrom(
          this.http.put<Resposta>(url, dados, {headers: header, responseType: 'json'}).pipe(
            catchError((error: AxiosError) => {
              this.tratamentoResponse(error);
              throw new ConexaoException('Erro na conexão '+url+'. Verifique as configurações de rede.');
            }),
          ),
      );

      this.tratamentoResponse(resposta);
      return this.criarRespostaSucesso(resposta);
    }

    /**
     * Acao http DELETE para acessos externos.
     * Retorna os dados e status.
     * 
     * @param url string - URL para a requisição.
     * @param token string - Token de autenticação, padrão é uma string vazia.
     * @param header objeto - Cabeçalhos da requisição, padrão é um objeto vazio.
     * @param dados objeto - Dados para a requisição, padrão é um objeto vazio.
     * @param authorization TipoAutenticacao - Tipo de autenticação, padrão é `TipoAutenticacao.BEARER`.
     * @returns Promise<Resposta> - Promessa que resolve para um objeto do tipo `Resposta`, contendo os campos lista, mensage, paginacao e status.
     * @see Resposta - Interface que define a estrutura do objeto de retorno.
    */
    public async sendDelete(url: string, token: string = '', header: any = {}, dados: any = {}, authorization = TipoAutenticacao.BEARER): Promise<Resposta> {
      this.logService.verbose('sendDelete: '+ url);
      
      if(header == null) {
        header = {};
      }

      header = this.configurarCliente(header);
      header = await this.configurarUsuario(header);
      
      if(authorization == TipoAutenticacao.BASIC){
        header = this.configurarTokenBasic(header, token);
      } else {
        header = this.configurarToken(header, token);
      }

      this.logService.debug('sendDelete header', header);
      const resposta: { data: Resposta, status: number, statusText: string, config: InternalAxiosRequestConfig } = await firstValueFrom(
          this.http.delete<Resposta>(url, {headers: header, responseType: 'json', data: dados}).pipe(
            catchError((error: AxiosError) => {
              this.tratamentoResponse(error);
              throw new ConexaoException('Erro na conexão '+url+'. Verifique as configurações de rede.');
            }),
          ),
      );

      this.tratamentoResponse(resposta);
      return this.criarRespostaSucesso(resposta);
    }

    /**
     * Usa encodeURIComponent para manipular os dados e converter em string para http query
     * 
     * @param dados object
     * @returns string
     */
    public converterQueryData(dados: any): string {
      let query: string[] = []
      for (const i in dados) {
          query.push(`${encodeURIComponent(i)}=${encodeURIComponent(dados[i])}`)
      }
      return (query.length > 0 ? '?' : '') + query.join('&')
    }

    private criarRespostaSucesso(resposta: { data: Resposta | undefined | string, status: number, statusText: string, config: InternalAxiosRequestConfig }): Resposta {
      const resp: Resposta = (resposta?.data && resposta?.data != '') ? resposta.data as Resposta : new Resposta(resposta.statusText, []);
      resp.status = new StatusResposta(true, resposta.status, resposta.config.url, resposta.statusText);
      return resp;
    }

    private tratamentoResponse(resposta: AxiosError | { data: Resposta, status: number, statusText: string, config: InternalAxiosRequestConfig }) {
        if(resposta instanceof String || typeof resposta === 'string') {
            this.logService.warn('Resposta da conexao: '+resposta);
        }else{
          let statusCode: number | string | undefined;
          let statusMessage: string | undefined;
          let dataMessage: string | undefined;
          let url: string | undefined
        
          if (resposta instanceof AxiosError) {
            url = resposta.config.url;
            const { response, status, code, message, cause } = resposta;
            statusCode = response?.status ?? status;

            if( !statusCode && (cause as any)?.errno) {
              statusCode = (cause as any)?.errno;
            }

            statusCode = statusCode ?? code;
            statusCode = statusCode ?? '(sem code)';
            statusMessage = response?.statusText ?? message;

            dataMessage = (response?.data as any)?.mensagem ?? null;
            dataMessage = dataMessage ?? (response?.data as any)?.message;
            dataMessage = dataMessage ?? message;
            
            dataMessage = (statusCode == '-3008' || statusCode == '-3001') ? 'Servidor DNS: Hostname especificado não pôde ser resolvido (ENOTFOUND).' : dataMessage;
          } else {
            const { status, statusText, data, config } = resposta;
            url = config.url;
            statusCode = status;
            statusMessage = statusText;
            dataMessage = data?.mensagem ?? statusText;
          }

          let msg = this.validacaoUtil.preenchido(dataMessage) ? dataMessage : statusMessage;
          if(statusCode != 200 && statusCode != 201 && statusCode != 204) {
              this.logService.error('CONEXAO API STATUS code "'+statusCode+'" msg "'+msg+"'");
              
              if (statusCode == 401 || statusCode == 403) {
                  msg = " Acesso negado – Usuário ou senha incorreta;\n "
                            +"1 – Certifique-se de que está utilizando o usuário e senha de telefonia correta. Se necessário, consulte em SISBB Telefone - 12 - 11;\n "
                            +"2 – Certifique-se de ter sido vinculado na opção “4000 Central Telefônica PVV” em SISBB Telefone - 12 - 21, pelo seu gestor.\n";
                  throw new AcessoNegadoException(msg, 'Acesso negado', url);
              }
              if (statusCode == 204) {
                  throw new DadosNaoEncontradosException("Sem resultado retornado.", msg, url);
              }
              if (statusCode == 400) {
                  throw new RequisicaoInvalidaException("Dados inválidos ou expirados.", msg, url);
              }
              if (statusCode == 404) {
                  throw new RequisicaoNaoEncontradaException("URL não encontrada.", msg, url);
              }
              if (statusCode == 422 || statusCode == 206 || statusCode == 208) {
                  throw new ValidacaoException(msg, 'Validacao API', url);
              }
              throw new ConexaoException(msg, 'Erro conexao API', url);
          }
        }
    }

}