const { mkdir } = require("fs/promises");



async function garantirPasta(caminho) {
  try {
    await mkdir(caminho, { recursive: true });
  
  } catch (err) {
    console.error("Erro ao criar pasta:", err);
  }
}




module.exports = garantirPasta;