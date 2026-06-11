import { read, mean, grey } from 'image-js';



const verificarCamera = async (caminho, canal) => {


    const img = await read(caminho);
    const cinza = img.grey();             // converte para tons de cinza
    const [brilho] = cinza.mean();            // brilho médio (0 a 255)

    let verificacaoImagem = ''
    let estadoCamera = ''

    brilho < 1 ? verificacaoImagem = 'DEFEITO' : verificacaoImagem = 'NORMAL' // VERIFICA SE APRESENTA FALHA OU NÃO


    if (verificacaoImagem === 'DEFEITO') {
        canal.possuiCamera === 'S'
            ? estadoCamera = 'DEFEITO'
            : estadoCamera = 'NÃO INSTALADA'
    } else if (verificacaoImagem === 'NORMAL') { // se o estado for NORMAL, significa que mesmo não constada como instalada, ela ainda vai ser marcada como normal
        estadoCamera = 'NORMAL'
    } else {
        estadoCamera = 'DEFEITO'
    }

    return estadoCamera


}


export default verificarCamera