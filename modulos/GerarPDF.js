const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');



function gerarHTML(dvrs, contagemCamerasStatus) {
  const blocos = dvrs.map(dvr => {


    const canais = dvr.canaisVerificados.map(canal => {
      let imgHtml = '<em>Imagem indisponível</em>';

      if (canal.caminhoArquivo && fs.existsSync(canal.caminhoArquivo)) {
        const buffer = fs.readFileSync(canal.caminhoArquivo);
        const base64 = buffer.toString('base64');
        const imgBase64 = `data:image/jpeg;base64,${base64}`;

        imgHtml = `<img src="${imgBase64}" />`;
      }

      // Fim do map do canais
      return `
        <div class="canal">
          <strong>${canal.nomeCanal} - ${canal.estadoCamera}</strong><br>
          ${imgHtml}
        </div>
      `;
    }).join('');

    // retorna o map do dvr = blocos
    return `
      <section class="dvr">
        <h2>${dvr.dvrLabel} (${dvr.dvrIp})</h2>
        ${dvr.canaisDefeitos && dvr.canaisDefeitos?.length > 0 ? `<h3> Canais com defeitos: ${dvr.canaisDefeitos.map((canal) => `${canal.nomeCanal}`).join(' | ')}</h3>` : '<h3>NENHUM DEFEITO ENCONTRADO</h3>'}
        <p>Status: ${dvr.dvrStatus} | Canais: ${dvr.dvrCanaisUso}</p>
        <div class="canais">
          ${canais}
        </div>
      </section>
    `;
  }).join('');

  // retorna todo mundo estruturado, html completo
  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial; padding: 20px; }
    .dvr { page-break-after: always; }
    .canal { margin-bottom: 20px; }
    img { width: 300px; border: 1px solid #ccc; }
  </style>
</head>
<body>

  <h1>Relatório de Inspeção de Câmeras</h1>
  <h3>Total de câmeras análisadas: ${Number(contagemCamerasStatus?.camerasFuncionando) + Number(contagemCamerasStatus?.camerasOffline) + Number(contagemCamerasStatus?.camerasNaoInstaladas)}
  <h3>Cameras normais: ${contagemCamerasStatus?.camerasFuncionando} | Câmeras defeituosas: ${contagemCamerasStatus?.camerasOffline} | Câmeras não instaladas: ${contagemCamerasStatus?.camerasNaoInstaladas}</h3>

  ${blocos}

</body>
</html>
`;
}



async function gerarPDF(dvrVerificados = [], caminhoSalvarPDF, caminhoArquivoCompleto, contagemCamerasStatus) {
  const html = gerarHTML(dvrVerificados, contagemCamerasStatus);

  fs.mkdirSync(caminhoSalvarPDF, { recursive: true });

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: [
      '--allow-file-access-from-files',
      '--disable-web-security'
    ]
  });

  const page = await browser.newPage();

  page.setDefaultNavigationTimeout(0); // remove o timeout global

  await page.setContent(html, {
    waitUntil: 'load',
    timeout: 0
  });

  await page.pdf({ path: caminhoArquivoCompleto, format: 'A4' });

  await browser.close();

  console.log('PDF gerado em:', caminhoArquivoCompleto);
}


module.exports = gerarPDF