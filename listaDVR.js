// ============================================================
//  listaDVR.js — Configuração dos DVRs monitorados
// ============================================================
//
//  Este arquivo define quais DVRs serão varridos pelo sistema.
//  Adicione ou remova objetos do array `cfgDVR` para incluir ou
//  excluir DVRs do monitoramento diário.
//
//  Estrutura de cada objeto DVR:
//  ┌───────────────────────────────────────────────────────────────────┐
//  │  ip               Endereço IP do DVR na rede local                │
//  │  port             Porta RTSP (padrão: "554")                      │
//  │  user             Usuário de acesso ao DVR                        │
//  │  password         Senha do DVR (encode: %23 equivale a '#')       │
//  │  label            Nome exibido nos relatórios e nas pastas geradas │
//  │  canalUso         Quantidade de canais efetivamente em uso        │
//  │  canalTotal       Total de slots de canal do dispositivo          │
//  │  canaisDisponiveis  Array com os canais que serão verificados:    │
//  │    ├ numCanal     Número do canal no DVR                          │
//  │    ├ nomeCanal    Descrição do local que a câmera filma           │
//  │    └ possuiCamera 'S' = câmera instalada | 'N' = sem câmera      │
//  └───────────────────────────────────────────────────────────────────┘
//
//  ⚠️  Canais com possuiCamera: 'N' são contabilizados como
//      "não instalados" no relatório final — eles ainda são testados,
//      mas falhas não incrementam o contador de câmeras com defeito.
//
//  Para adicionar um novo DVR copie o bloco de exemplo abaixo,
//  cole dentro do array e ajuste cada propriedade conforme a instalação.
// ============================================================

const cfgDVR = [
    {
        ip: "192.168.1.100",            // ⚠️ Substitua pelo IP do DVR na sua rede
        port: "554",                    // Porta RTSP padrão — altere se necessário
        user: "admin",                  // Usuário de acesso ao DVR
        password: "suasenha",           // ⚠️ Substitua pela senha do DVR
        label: "EMPRESA-X - ENTRADA",   // Nome que aparecerá nos relatórios
        canalUso: 4,                    // Canais em uso neste DVR
        canalTotal: 16,                 // Total de canais do equipamento
        canaisDisponiveis: [
            // numCanal  → número do canal no DVR
            // nomeCanal → descrição do ponto filmado
            // possuiCamera → 'S' (instalada) | 'N' (sem câmera)
            { numCanal: 1, nomeCanal: "1 - PORTÃO PRINCIPAL",  possuiCamera: 'S' },
            { numCanal: 2, nomeCanal: "2 - ESTACIONAMENTO",    possuiCamera: 'S' },
            { numCanal: 3, nomeCanal: "3 - CORREDOR INTERNO",  possuiCamera: 'S' },
            { numCanal: 4, nomeCanal: "4 - SALA DE REUNIÕES",  possuiCamera: 'S' },
            { numCanal: 5, nomeCanal: "5",                     possuiCamera: 'N' },
            { numCanal: 6, nomeCanal: "6",                     possuiCamera: 'N' },
            { numCanal: 7, nomeCanal: "7",                     possuiCamera: 'N' },
            { numCanal: 8, nomeCanal: "8",                     possuiCamera: 'N' },
            { numCanal: 9, nomeCanal: "9",                     possuiCamera: 'N' },
            { numCanal: 10, nomeCanal: "10",                   possuiCamera: 'N' },
            { numCanal: 11, nomeCanal: "11",                   possuiCamera: 'N' },
            { numCanal: 12, nomeCanal: "12",                   possuiCamera: 'N' },
            { numCanal: 13, nomeCanal: "13",                   possuiCamera: 'N' },
            { numCanal: 14, nomeCanal: "14",                   possuiCamera: 'N' },
            { numCanal: 15, nomeCanal: "15",                   possuiCamera: 'N' },
            { numCanal: 16, nomeCanal: "16",                   possuiCamera: 'N' },
        ]
    }
    // Adicione mais DVRs aqui seguindo a mesma estrutura acima.
    // Exemplo de DVR com canal único (câmera IP avulsa):
    // {
    //     ip: "192.168.1.101", port: "554", user: "admin", password: "suasenha",
    //     label: "EMPRESA-X - CÂMERA INTERNA 01", canalUso: 1, canalTotal: 1,
    //     canaisDisponiveis: [{ numCanal: 1, nomeCanal: "1", possuiCamera: 'S' }]
    // },
]

module.exports = { cfgDVR }
