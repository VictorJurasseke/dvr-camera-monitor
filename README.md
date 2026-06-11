# CAMERAS-DEMO — Sistema de Monitoramento Automático de Câmeras

Sistema Node.js que realiza varreduras diárias em DVRs via RTSP, analisa o estado de cada câmera, gera um relatório em PDF e distribui os resultados por **e-mail** e **WhatsApp**.

---

## Visão geral

A cada execução o sistema:

1. Testa a conectividade de cada DVR na rede (portas 554 e 80)
2. Captura um frame de cada canal via FFmpeg (stream RTSP)
3. Analisa o brilho da imagem para classificar a câmera como `NORMAL`, `DEFEITO` ou `NÃO INSTALADA`
4. Gera um PDF com resumo estatístico e as imagens de todos os canais
5. Envia o PDF por e-mail para os destinatários configurados
6. Envia uma mensagem de texto resumida pelo WhatsApp usando a biblioteca **Baileys**

---

## Fluxo de execução

```
SalvandoCanal.js (entrada)
        │
        ├─ Para cada DVR em listaDVR.js
        │       ├─ BatendoIp.js        → verifica se o DVR está online
        │       ├─ VerificarPasta.js   → garante que as pastas de saída existem
        │       └─ Para cada canal:
        │               ├─ CapturarFrame.js   → FFmpeg captura o frame RTSP
        │               └─ VerificarImagem.js → analisa brilho (image-js)
        │
        ├─ GerarPDF.js       → Puppeteer renderiza HTML → PDF
        ├─ EnviarEmail.js    → Nodemailer envia o PDF por Gmail
        └─ EnvioZap.js       → Baileys envia resumo pelo WhatsApp
```

---

## Pré-requisitos

| Ferramenta | Versão mínima | Observação |
|---|---|---|
| **Node.js** | 18+ | Necessário suporte a ES Modules (`import/export`) |
| **FFmpeg** | qualquer recente | Deve estar no PATH do sistema |
| **Google Chrome** | qualquer estável | Usado pelo Puppeteer para gerar o PDF |
| **Conta Gmail** | — | Com **senha de app** habilitada (não a senha normal) |
| **WhatsApp** | — | O número remetente precisa estar autenticado via QR Code na primeira execução |

> **FFmpeg — instalação no Windows:**
> 1. Baixe em [ffmpeg.org/download.html](https://ffmpeg.org/download.html) (build recomendada: **gyan.dev** ou **BtbN**)
> 2. Extraia a pasta e mova para um local fixo, ex.: `C:\ffmpeg`
> 3. Adicione `C:\ffmpeg\bin` às **Variáveis de Ambiente** do sistema (PATH)
> 4. Confirme a instalação abrindo um terminal e rodando `ffmpeg -version`
>
> Sem o FFmpeg no PATH o sistema não consegue capturar os frames das câmeras e toda varredura falhará.

> **Windows:** o caminho padrão do Chrome esperado pelo Puppeteer é  
> `C:\Program Files\Google\Chrome\Application\chrome.exe`  
> Verifique em `modulos/GerarPDF.js` se o caminho corresponde ao seu ambiente.

---

## Estrutura do projeto

```
CAMERAS-DEMO/
├── listaDVR.js              ← configuração dos DVRs monitorados (edite aqui)
├── SalvandoCanal.js         ← ponto de entrada principal
├── EnvioZap.js              ← envio de mensagens via WhatsApp (Baileys)
├── auto_exec_relatorio.bat  ← atalho Windows para execução agendada
├── package.json
│
├── modulos/
│   ├── CfgDVR.js            ← classe DVR + importa listaDVR.js
│   ├── BatendoIp.js         ← testa conectividade TCP do DVR
│   ├── CapturarFrame.js     ← captura frame via FFmpeg/RTSP
│   ├── VerificarImagem.js   ← analisa brilho da imagem (image-js)
│   ├── GerarPDF.js          ← gera PDF com Puppeteer
│   ├── EnviarEmail.js       ← envia e-mail com Nodemailer/Gmail
│   ├── ListaContatos.js     ← lista de destinatários (e-mail e WhatsApp)
│   ├── construirMensagemZap.js ← formata mensagem de texto do WhatsApp
│   ├── DiaAtual.js          ← retorna data atual formatada (pt-BR)
│   ├── VerificarPasta.js    ← cria estrutura de diretórios de saída
│   └── InterpretarErros.js  ← traduz códigos de erro do FFmpeg
│
└── Cameras/                 ← gerado em tempo de execução (no .gitignore)
    └── Imagens/
        └── [ano]/[mês]/[dia]/
            ├── [DVR-label]/
            │   ├── frame-canal-1.jpg
            │   └── ...
            └── Relatório-DD-MM-YYYY.pdf
```

---

## Instalação

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/cameras-demo.git
cd cameras-demo

# Instale as dependências
npm install
```

---

## Configuração

### 1. DVRs — `listaDVR.js`

Este é o único arquivo que você precisa editar para cadastrar seus DVRs.  
Cada objeto do array representa um dispositivo:

```js
const cfgDVR = [
    {
        ip: "192.168.1.100",           // IP do DVR na rede local
        port: "554",                   // porta RTSP (padrão: 554)
        user: "admin",                 // usuário de acesso
        password: "suasenha",          // senha (encode: %23 = '#')
        label: "EMPRESA-X - ENTRADA",  // nome exibido nos relatórios
        canalUso: 4,                   // canais efetivamente em uso
        canalTotal: 16,                // total de slots do DVR
        canaisDisponiveis: [
            { numCanal: 1, nomeCanal: "PORTÃO PRINCIPAL", possuiCamera: 'S' },
            { numCanal: 2, nomeCanal: "ESTACIONAMENTO",   possuiCamera: 'S' },
            { numCanal: 3, nomeCanal: "3",                possuiCamera: 'N' },
            // possuiCamera: 'S' → câmera instalada
            // possuiCamera: 'N' → canal sem câmera (contabilizado como "não instalado")
        ]
    }
    // adicione mais DVRs seguindo a mesma estrutura
]
```

### 2. Destinatários — `modulos/ListaContatos.js`

```js
// E-mails que receberão o PDF ao final da varredura
const emailEnviar = [
    "seuemail@example.com",
]

// Contatos do WhatsApp — formato: DDI + DDD + número (sem "+")
const contatosEnviar = [
    { nomeContato: "Responsável TI", numTelefone: 5511999999999 },
]
```

### 3. E-mail remetente — `modulos/EnviarEmail.js`

O sistema usa **Gmail + senha de app** para enviar os relatórios.

1. Acesse [myaccount.google.com](https://myaccount.google.com) → **Segurança** → **Senhas de app**
2. Gere uma senha de 16 caracteres para o aplicativo
3. Substitua os placeholders no arquivo:

```js
auth: {
    user: "seuemail@gmail.com",    // Gmail remetente
    pass: "xxxx xxxx xxxx xxxx",   // senha de app gerada
},
```

### 4. WhatsApp — `EnvioZap.js` (Baileys)

O sistema utiliza a biblioteca [Baileys](https://github.com/whiskeysockets/baileys) para enviar mensagens pelo WhatsApp Web.

> **Número remetente:** o WhatsApp vinculado à conta que enviará as mensagens deve ser o mesmo número autenticado na sessão Baileys.  
> Configure o número remetente em `EnvioZap.js` conforme sua instalação.

**Primeira execução — autenticação via QR Code:**

```bash
node SalvandoCanal.js
```

Na primeira vez será exibido um QR Code no terminal. Abra o WhatsApp no celular → **Dispositivos conectados** → **Conectar dispositivo** e leia o QR Code. As credenciais serão salvas na pasta `auth_info/` (já no `.gitignore`) e não será necessário autenticar novamente.

---

## Execução

```bash
node SalvandoCanal.js
```

O relatório PDF é salvo em:

```
Cameras/Imagens/<ano>/<mês>/<dia>/Relatório-DD-MM-YYYY.pdf
```

### Agendamento automático (Windows)

Use o arquivo `auto_exec_relatorio.bat` com o **Agendador de Tarefas do Windows** para executar o sistema diariamente:

1. Abra o **Agendador de Tarefas** (`taskschd.msc`)
2. Crie uma nova tarefa básica
3. Defina o horário desejado (ex.: 06:00)
4. Em "Ação", aponte para `auto_exec_relatorio.bat`

---

## Lógica de classificação de câmeras

| Estado | Condição | Contabilizado como |
|---|---|---|
| `NORMAL` | Brilho médio ≥ 1 | Câmera funcionando |
| `DEFEITO` | Brilho médio < 1 | Câmera com defeito (se `possuiCamera: 'S'`) |
| `NÃO INSTALADA` | Brilho médio < 1 | Não instalada (se `possuiCamera: 'N'`) |
| `NÃO DETECTADA` | FFmpeg timeout/erro | Câmera com defeito (se `possuiCamera: 'S'`) |

---

## Dependências principais

| Pacote | Finalidade |
|---|---|
| `@whiskeysockets/baileys` | Envio de mensagens via WhatsApp Web |
| `puppeteer` | Renderização de HTML para PDF (usa o Chrome instalado) |
| `nodemailer` | Envio de e-mail via Gmail SMTP |
| `image-js` | Análise de brilho das imagens capturadas |
| `qrcode-terminal` | Exibe QR Code de autenticação do WhatsApp no terminal |

---

## .gitignore relevante

```
node_modules/
Cameras/         ← imagens e PDFs gerados (podem ser centenas de MBs)
auth_info/       ← credenciais de sessão do WhatsApp (nunca versione isso)
```
