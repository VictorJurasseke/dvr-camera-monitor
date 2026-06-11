

const { exec } = require("child_process"); // Lib de executar comandos cmd
const path = require("path"); // Lib interna de manipular e criar diretórios respectivo ao O.S
const interpretarErros = require("./InterpretarErros");



function capturarFrame({
    canal,
    user,
    password,
    label,
    ip,
    caminhoArquivo,
    nomeArquivo,
    timeout = 5000
}) {
    return new Promise((resolve, reject) => {

        const rtsp = `rtsp://${user}:${password}@${ip}:554/cam/realmonitor?channel=${canal.numCanal}&subtype=0`;

        const cmd = `ffmpeg -y -rtsp_transport tcp -i "${rtsp}" -frames:v 1 "${caminhoArquivo}"`;

        console.log("VARRENDO A CÂMERA");

        const processo = exec(cmd, (err, stdout, stderr) => {

            clearTimeout(timer);

    

            if (err) {
                interpretarErros(err.code, label, canal);
                return reject({
                    ok: false,
                    code: err.code,
                    mensagem: "Falha ao capturar frame"
                });
            }

            resolve(nomeArquivo);
        });

        const timer = setTimeout(() => {
            console.log("⏱ Timeout — matando ffmpeg");
            processo.kill("SIGKILL");

            reject({
                ok: false,
                mensagem: "Timeout ao capturar frame"
            });

        }, timeout);

    });
}

module.exports = capturarFrame