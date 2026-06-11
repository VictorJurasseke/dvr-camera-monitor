// VARRE TODOS OS DVR, TODOS OS CANAIS E CRIA A MENSAGEM

const PegarDiaAtual = require("./DiaAtual")

const construirMensagem = (dvrVerificados, contagem) => {
    console.log('DVR VERIFICADOS', dvrVerificados)

    const { diaAtual, mesAtual, anoAtual } = PegarDiaAtual()

    const dvrsOffline = dvrVerificados.filter((dvr) => dvr.dvrStatus === 'OFFLINE')

    let dvrListaOfflineMsg = `*LISTA DE DVR FORA DO AR:*
    `


    for (const dvrOffline of dvrsOffline) {
        dvrListaOfflineMsg += `
- ${dvrOffline.dvrLabel} - ${dvrOffline.dvrIp}`
    }

    let mensagem = `
*MENSAGEM AUTOMÁTICA*

*VARREDURA DAS CÂMERAS DIÁRIO - ${diaAtual} de ${mesAtual} de ${anoAtual}*


CAMERAS ANÁLISADAS: *${contagem.camerasFuncionando + contagem.camerasOffline + contagem.camerasNaoInstaladas}*
CAMERAS FUNCIONANDO: *${contagem.camerasFuncionando}*
CAMERAS NÃO INSTALADAS: *${contagem.camerasNaoInstaladas}*
CAMERAS COM DEFEITO: *${contagem.camerasOffline}*

${dvrsOffline.length > 0 ? `${dvrListaOfflineMsg}` : ''}

${dvrVerificados.length > 0 && '*CÂMERAS DEFEITUOSAS:*'}
`

    for (const dvr of dvrVerificados) {

        console.log('VERIFICANDO:', dvr.dvrLabel) // Se não houver defeitos, ele nem mostra
        if (!dvr.canaisDefeitos || dvr.canaisDefeitos?.length == 0) {
            mensagem += ''
            continue
        }

        mensagem += `
DVR - *${dvr.dvrLabel}*
IP do DVR - *${dvr.dvrIp}*
STATUS - *${dvr.dvrStatus}* 
    `




        for (const canal of dvr.canaisDefeitos) {
            mensagem += `
Canal: ${canal.nomeCanal}
Estado: ${canal.estadoCamera}
        `
        }


        mensagem += '\n\n ===== \n\n'

    }
    // cria a mensagem aqui e envia pro start enviar
    return mensagem
}


module.exports = construirMensagem