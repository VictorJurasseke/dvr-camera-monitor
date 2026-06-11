import makeWASocket, { delay, useMultiFileAuthState, fetchLatestBaileysVersion } from '@whiskeysockets/baileys'
import { level } from 'image-js'
import qrcode from 'qrcode-terminal'
import P from 'pino'
import { contatosEnviar, emailEnviar } from './modulos/ListaContatos.js'
import construirMensagem from './modulos/construirMensagemZap.js'




// MATA OS CONSOLES DO BAILEYS, TOKEN E INFORMAÇÕES DAS MENSAGENS ENVIADAS
const originalWrite = process.stdout.write
process.stdout.write = function (chunk, encoding, callback) {
  const text = chunk.toString()

  if (
    text.includes('Closing session') ||
    text.includes('Removing old closed session') ||
    text.includes('SessionEntry') ||
    text.includes('chainKey') ||
    text.includes('rootKey')
  ) {
    return
  }

  return originalWrite.apply(process.stdout, arguments)
}



async function start(mensagem) {
  const { state, saveCreds } = await useMultiFileAuthState('auth_info')

  const { version } = await fetchLatestBaileysVersion()

  const sock = makeWASocket({
    auth: state,
    logger: P({ level: 'fatal' }),
    browser: ['Windows', 'Chrome', '120.0.0.0'],
    version
  })





  sock.ev.on('creds.update', saveCreds)

  sock.ev.on('connection.update', async (update) => {
    const { connection, qr, lastDisconnect } = update



    if (qr) {
      console.log('📱 QR RECEBIDO')
      qrcode.generate(qr, { small: true })
    }

    if (connection === 'open') {
      console.log('🟢 WhatsApp conectado')

      try {
        await delay(3000)

        for (const contato of contatosEnviar) {
          console.log('➡️ Enviando para:', contato.nomeContato)

          await sock.sendMessage(
            `${contato.numTelefone}@s.whatsapp.net`,
            { text: mensagem }
          )

          await delay(3000)
        }

        console.log('✅ Todas as mensagens enviadas')
        process.exit(0)

      } catch (err) {
        console.error('❌ Erro ao enviar mensagem:', err)
        process.exit(1)
      }
    }

    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode
      console.log('Last disconnect', lastDisconnect)
      console.log('🔴 Conexão fechada. Código:', code)
    }
  })
}




async function enviarMensagem(dvrVerificados, contagem) {

  let mensagem = construirMensagem(dvrVerificados, contagem)
  await start(mensagem.trim())

}



export default enviarMensagem