const nodemailer = require("nodemailer");
const PegarDiaAtual = require("./DiaAtual");

const path = require("path")


async function enviarEmail(nomeArquivo, caminhoArquivoCompleto, email) {


    try {

        const { diaAtual, mesAtual, anoAtual } = PegarDiaAtual()

        // ⚠️ Configure sua conta Gmail antes de executar:
        //    1. Acesse myaccount.google.com → Segurança → Senhas de app
        //    2. Gere uma senha de app e cole no campo "pass" abaixo
        //    3. Substitua "user" pelo endereço Gmail remetente
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: "seuemail@gmail.com",   // ⚠️ Substitua pelo Gmail remetente
                pass: "xxxx xxxx xxxx xxxx",  // ⚠️ Substitua pela senha de app do Gmail
            },
        });


        const info = await transporter.sendMail({
            from: `"Relatório das câmeras - ${diaAtual} de ${mesAtual} de ${anoAtual} " <seuemail@gmail.com>`,
            to: email,
            subject: "RELATÓRIO DAS CÂMERAS",
            text: "Segue em anexo o relatório das câmeras. ",
            html: `<b>Segue em anexo o relatório das câmeras ${diaAtual} de ${mesAtual} de ${anoAtual} .</b>`,
            attachments: [
                {
                    filename: nomeArquivo,
                    path: caminhoArquivoCompleto,
                },
            ],
        });
    } catch (error) {
        console.log('OCORREU UM ERRO', error)
    }


}

module.exports = enviarEmail
