export class AutenticacaoRequestSession {

    public matricula;
    public nome;
    public nomeCompleto;
    public nomePerfil;
    public uor;
    public localidade?;
    public uf?;
    public ramal?;
    public extensionUuid?;
    
}

export class AutenticacaoSession extends AutenticacaoRequestSession {

    public idUsuario;
    public senha;
    public email;
    public token;
    public idPerfil;
    public permissoes;
    public idDependencia;
    public nomeDependencia;
    public codigoDependencia?;
    public isGestor;
    public isSupervisor;
    public isAdmin;
    public isAdminBBTS;

    public codigoConta?;
    public nomeEfetivo?;
    public categoriaLigacao?;
    public grupoLigacao?;

    public numeroInterno?;
    public numeroExterno?;
    public numeroImpessoal?;
    public dominio?;
    public dependenciaDac?;
            
}