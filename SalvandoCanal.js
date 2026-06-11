const PegarDiaAtual = require("./modulos/DiaAtual"); // Pega o dia atual
const gerarPDF = require("./modulos/GerarPDF.js");
const enviarEmail = require("./modulos/EnviarEmail.js");
const { DVR, cfgDVR } = require("./modulos/CfgDVR");

const path = require("path");
const { default: enviarMensagem } = require("./EnvioZap.js");
const { emailEnviar } = require("./modulos/ListaContatos.js");


async function SalvarInformaçõesDosDVR() {

  const dvrVerificados = [] // Guarda os DVRS com seus respectivos canais com defeitos


  const contagemCamerasStatus = {
    camerasFuncionando: 0,
    camerasOffline: 0,
    camerasNaoInstaladas: 0
  }


  // CONTEXTO AQUI

  const contexto = {
    ...PegarDiaAtual(),
    contagem: contagemCamerasStatus
  }


  for (const cfg of cfgDVR) { // varre todos os dvr

    const dvr = new DVR(cfg, contexto) // passa o objeto com as informações do dvr, e o dia atual
    const resultado = await dvr.processar()
    dvrVerificados.push(resultado)
  }



  const nomeArquivo = `Relatório-${contexto.diaAtual}-${contexto.mesAtual}-${contexto.anoAtual}.pdf` // nomeia o pdf
  const caminhoSalvarPDF = path.join(process.cwd(), "Cameras", "Imagens", contexto.anoAtual, contexto.mesAtual, contexto.diaAtual) // cria o caminho para salvar o pdf
  const caminhoArquivoCompleto = path.join(caminhoSalvarPDF, nomeArquivo) // Cria o caminho completo para salvar o pdf





  console.log('Gerando pdf...')
  await gerarPDF(dvrVerificados, caminhoSalvarPDF, caminhoArquivoCompleto, contexto.contagem)

  console.log('Varredura finalizada. Iniciando envio de Email')
  await emailEnviar.forEach((email) => { enviarEmail(nomeArquivo, caminhoArquivoCompleto, email); console.log(`Enviado email para: ${email}`) })

  console.log('Enviado zap para os guri')
  await enviarMensagem(dvrVerificados, contexto.contagem)
}




async function main() {
  await SalvarInformaçõesDosDVR();
}


main();