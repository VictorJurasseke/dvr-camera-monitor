const dvrOnline = require("./BatendoIp")
const capturarFrame = require("./CapturarFrame")
const garantirPasta = require("./VerificarPasta")
const path = require("path");

// A lista de DVRs foi movida para listaDVR.js na raiz do projeto.
// Edite aquele arquivo para adicionar, remover ou alterar DVRs monitorados.
const { cfgDVR } = require('../listaDVR')



class DVR {
    constructor(cfg, contexto) {
        this.ip = cfg.ip // IP do dvr
        this.label = cfg.label // nome do dvr
        this.canalUso = cfg.canalUso // quantidade de canais em uso
        this.canalTotal = cfg.canalTotal
        this.port = cfg.port

        this.password = cfg.password
        this.user = cfg.user

        this.contexto = contexto // Espaço na memória reservado a cada ação
        this.canaisVerificados = [] // Quantidade de canais verificados neste dvr
        this.canaisDisponiveis = cfg.canaisDisponiveis
    }

    async processar() {
        const online = await dvrOnline(this) && await dvrOnline({ ...this, port: '80' })// passa o objeto para processar, valida a porta 8080 também

        if (!online) {
            console.log(`DVR ${this.label} OFFLINE`)
            return this.resultadoOffline()
        }

        console.log(`DVR ${this.label} ESTA ONLINE - INICIANDO PROTOCOLO DE VARREDURA`)

        console.log('PREPARANDO PASTAS')
        await this.prepararPastas() // prepara para ver se a pasta existe

        console.log(`INICIANDO VARREDURA DOS CANAIS DO DVR ${this.label} | IP ${this.ip}`, this.label)
        await this.varrerCanais()

        console.log('DVR FINALIZADO')
        return this.resultadoOnline()
    }


    async prepararPastas() {
        // VERIFICA SE A PASTA DO DVR DO DIA MES E ANO EXISTE
        const { anoAtual, mesAtual, diaAtual } = this.contexto // pega o dia mes e ano atual do objeto

        this.caminhoBase = path.join(process.cwd(), "Cameras", "Imagens", anoAtual, mesAtual, diaAtual, this.label);

        garantirPasta(this.caminhoBase); // GARANTIR PASTA DO DVR

    }

    async varrerCanais() {
        const verificarCamera = (await import('./VerificarImagem.js')).default


        if (this.canaisDisponiveis.length < 0) {
            return console.log('Este DVR não possui camerâs registradas para serem análisadas')
        }

        await Promise.all(
            this.canaisDisponiveis.map(canalObj =>
                this.processarCanal(canalObj, verificarCamera)
            )
        )

        // alinha em ordem
        this.canaisVerificados.sort((a, b) => a.numCanal - b.numCanal)


    }


    async processarCanal(canal, verificarCamera) {
        try {

            // criamos o nome do arquivo pela base na qual ele esta e o nome do arquivo caminho/arquivo
            let nomeArquivo = `${this.label}-${canal.nomeCanal}.jpg`
            const caminhoArquivo = path.join(this.caminhoBase, nomeArquivo)

            await capturarFrame({
                ...this,
                canal: canal,
                caminhoArquivo,
                nomeArquivo
            })


            const estadoCamera = await verificarCamera(caminhoArquivo, canal) // Verifica o brilho da imagem <- DEVOLVE (DEFEITO, NORMAL, CAMERA NÃO INSTALADA)

            this.atualizarContadores(estadoCamera, canal) // ela é responsavel por atualizar o contador se esta no estado offline/online


            // se tiver sido verificado com sucesso, ele cria seguindo o padrão que ele devolve, caso contrario manda não detectada
            this.canaisVerificados.push({
                ...canal,
                estadoCamera: estadoCamera, // passa se a camera esta com defeito ou normal
                caminhoArquivo
            })


        } catch (error) {

            console.log('ERRO AO TENTAR CAPTURAR CANAL:', error)
            // Se der erro quer dizer que não conseguiu acessar a cãmera
            this.canaisVerificados.push({
                ...canal,
                estadoCamera: 'NÃO DETECTADA',
                caminhoArquivo: ''
            })
        }
    }


    // TRATA OS CONTADORES DE CAMERAS FUNCIONANDO E NÃO FUNCIONANDO
    atualizarContadores(estado, canal) {
        if (estado === 'DEFEITO' || estado === 'NÃO DETECTADA') {
            canal.possuiCamera === 'S'
                ? this.cameraOffline() // Se o campo possuir camera for possuiCamera:'s' significa que possui camera mas esta offline
                : this.camerasNaoInstalada() // se possuir camera for 'N' significa que as câmeras não foram instaladas e seguem desabilitadas
        } else if (estado === 'NORMAL') { // se o estado for NORMAL, significa que mesmo não constada como instalada, ela ainda vai ser marcada como normal
            this.contexto.contagem.camerasFuncionando++
        } else {
            this.contexto.contagem.camerasNaoInstaladas++
        }
    }


    // RETORNA O OBJETO DE DVR OFFLINE
    resultadoOffline() {
        return {
            dvrLabel: this.label,
            dvrStatus: 'OFFLINE',
            dvrIp: this.ip,
            dvrCanaisUso: this.canalUso,
            canaisVerificados: [],
            canaisDefeitos: []
        }
    }

    // RETORNA O OBJETO DE DVR ONLINE COM SUAS INFORMAÇÕES JÁ VARRIDAS
    resultadoOnline() {
        return {
            dvrLabel: this.label,
            dvrStatus: 'ONLINE',
            dvrIp: this.ip,
            dvrCanaisUso: this.canalUso,
            canaisVerificados: this.canaisVerificados,
            canaisDefeitos: this.canaisVerificados.filter((canal) => (canal.estadoCamera === 'DEFEITO' || canal.estadoCamera === 'NÃO DETECTADA') && canal.possuiCamera === 'S') || []
        }
    }


    cameraOffline() {
        this.contexto.contagem.camerasOffline++
    }

    camerasNaoInstalada() {
        this.contexto.contagem.camerasNaoInstaladas++
    }




}

module.exports = { DVR, cfgDVR }
