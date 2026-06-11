// ============================================================
//  ListaContatos.js — Destinatários de e-mail e WhatsApp
// ============================================================
//
//  emailEnviar   → array com os endereços que receberão o PDF
//                  por e-mail ao final de cada varredura.
//
//  contatosEnviar → array com os contatos que receberão a
//                  mensagem de resumo pelo WhatsApp (via Baileys).
//                  O campo numTelefone deve seguir o formato
//                  internacional sem "+": DDI + DDD + número.
//                  Exemplo Brasil: 5511999999999
//
//  Para ativar um contato basta descomentar a linha correspondente.
// ============================================================

const emailEnviar = [
    "seuemail@example.com",          // ⚠️ Substitua pelo e-mail de destino
    // "outro@example.com",
]

const contatosEnviar = [
    {
        nomeContato: "Responsável TI",
        numTelefone: 5511999999999    // ⚠️ Substitua pelo número no formato DDI+DDD+número
    },
    // {
    //     nomeContato: "Gestor",
    //     numTelefone: 5511988888888
    // },
    // {
    //     nomeContato: "Supervisor",
    //     numTelefone: 5511977777777
    // },
]


module.exports = {
    contatosEnviar,
    emailEnviar
}
