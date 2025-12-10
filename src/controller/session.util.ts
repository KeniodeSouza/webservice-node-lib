import { Injectable } from "@nestjs/common";
import { FastifyRequest } from "fastify";
import { LogService } from "../business/log.service";

@Injectable()
export class SessionUtil {

    constructor(private logService: LogService) {}

    public async getSessionData(req: FastifyRequest, chave: string): Promise<any | null> {
        this.logService.debug('Iniciando getSessionData para '+req.url);
        const sessionId = this.getSessionId(req);
        const valor = await this.getSessionDataSessionId(sessionId, req, chave);
        return valor;
    }

    public async setSessionData(req: FastifyRequest, chave: string, valor: any): Promise<void> {
        this.logService.debug('Iniciando setSessionData para '+req.url);
        const sessionId = this.getSessionId(req);
        await this.setSessionDataSessionId(sessionId, req, chave, valor);
    }

    public async invalidateSession(req) {
        const sessionId = this.getSessionId(req);
        if(sessionId == null) {
            return;
        }

        try {
            if (typeof req.sessionStore === 'function') {
                await new Promise<void>((resolve, reject) => {
                    req.sessionStore.destroy(sessionId, (err) => {
                        if (err) {
                            return reject(err);
                        }
                        resolve();
                    });
                });
            }else {
                req.session.delete();
            }
        } catch (error) {
            this.logService.verbose('Erro ao destruir a sessão Redis');
        }
    }

    private getSessionId(req: FastifyRequest) {
        if(req == null || req?.cookies == null) {
            this.logService.debug('getSessionId req ou cookie estao nulos!');
            return null;
        }

        const sessionIdComp = req.cookies[process.env.SISTEMA+'-cookie-comp'];
        const sessionIdServer = req.cookies[process.env.SISTEMA+'-cookie-server'];
        const sessionIdClient = req.cookies[process.env.SISTEMA+'-cookie-client'];
      
        if (!sessionIdComp && !sessionIdServer && !sessionIdClient) {
            this.logService.info('Cookie sessao server, comp ou client nao encontrado em getSessionId '+req.url);
            return null;
        }
        if (!sessionIdClient && !req.sessionStore) {
            this.logService.info('Nenhuma sessao configurada em getSessionId '+req.url);
            return null;
        }

        if(sessionIdClient) { 
            this.logService.debug('sessao CLIENTE reconhecida');
            return sessionIdClient;
        }
        else if(sessionIdComp) { 
            this.logService.debug('sessao COMP reconhecida');
            return sessionIdComp;
        }
        else if(sessionIdServer) { 
            this.logService.debug('sessao SERVER reconhecida');
            return sessionIdServer;
        }
        else { 
            this.logService.info('NENHUMA sessao reconhecida');
            return null;
        }
    }

    private async getSessionDataSessionId(sessionId: string, req: FastifyRequest, chave: string): Promise<any | null> {
        if(sessionId == null) {
            return null;
        }

        try {

            let sessionData = null;
            if (typeof req.sessionStore === 'function') {
                sessionData = await new Promise<string | null>((resolve, reject) => {
                    req.sessionStore.get(sessionId, (err, session) => {
                    if (err) {
                        return reject(err);
                    }
                    if (!session) {
                        return reject('Sessao nao encontrada para id '+sessionId);
                    }
                    resolve(session[chave]);
                    });
                });
            }else {
                sessionData = (req as any).session?.get(chave);
            }
      
          return sessionData;
        } catch (error) {
          this.logService.error('getSessionDataSessionId error: '+error);
        }
        return null;
    }

    private async setSessionDataSessionId(sessionId: string, req: FastifyRequest, chave: string, valor: any): Promise<any | null> {
        try {
            if (typeof req.sessionStore === 'function') {
                await new Promise<void>((resolve, reject) => {
                    req.sessionStore.get(sessionId, (err, session) => {
                        if (err) {
                            return reject(err);
                        }
                        if (!session) {
                            return reject('Sessao nao encontrada para id '+sessionId);
                        }

                        session[chave] = valor;
                        req.sessionStore.set(sessionId, session, (err) => {
                            if (err) {
                                return reject(err);
                            }
                            resolve();
                        });
                        
                    });
                });
            }else {
                (req as any).session.set(chave, valor);
            }
        } catch (error) {
            this.logService.error('setSessionDataSessionId error: '+error);
        }
    }
}