
const interpretarErros = (code, label, canal) => {
    switch (code) {
        case 3199971767:
            console.log(`DVR ${label} NÃO FOI POSSIVEL LOCALIZAR O CANAL ${canal}`)
            break;

        default:
            console.log(`AO TENTAR SALVAR A IMAGEM DO DVR ${label}, OCORREU UM ERRO, NÃO FOI POSSIVEL SALVAR IMAGEM DO ${canal}`)
            console.log(`CÓDIGO DE ERRO:${code}`)
        // executado se nenhum case for atendido
    }

}

module.exports = interpretarErros