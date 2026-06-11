const PegarDiaAtual = () => {
  const d = new Date();

  return {
    diaAtual: String(d.getDate()).padStart(2, "0"),
    mesAtual: d.toLocaleString("pt-BR", { month: "long" }),
    anoAtual: String(d.getFullYear())
  };
};

module.exports = PegarDiaAtual;
