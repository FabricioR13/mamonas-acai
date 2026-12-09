// ── ATUALIZAÇÕES AUTOMÁTICAS DO BANCO ─────────────────────────────────────
// Mudanças no cardápio/configurações que a TF Solutions envia junto com o código.
// Quando um admin entra no painel, cada atualização da lista que ainda não foi
// aplicada roda uma única vez e fica registrada em configuracoes/geral.atualizacoesAplicadas.
// Para mandar uma mudança nova: acrescentar um item no fim da lista com um id novo e fazer o push.
// Cada atualização só acrescenta ou ajusta campos; nunca apaga produto, pedido ou categoria.

const ATUALIZACOES_BANCO = [
  {
    id: "2026-12-09-fotos-capas-adicionais",
    descricao: "Fotos reais, capas das categorias, Crepe no copo, Morango e Creme de Stikadinho, açaí puro +R$ 2",
    async aplicar(db, cfgRef) {
      const F = (n) => `assets/fotos/${n}.jpg`;
      const agora = firebase.firestore.FieldValue.serverTimestamp();

      const produtos = {
        1: { imagem: F("acai-400"), galeria: [F("acai-300"), F("acai-500")] },
        7: { imagem: F("acai-500"), galeria: [F("acai-300"), F("acai-400")] },
        8: { imagem: F("acai-kids"), galeria: [] },
        2: { imagem: F("crepe-copo"), galeria: [F("capa-crepe-copo")], categoria: "crepe-copo" },
        3: { imagem: F("crepe"), galeria: [F("capa-crepe")] },
        4: { imagem: F("capa-crepe"), galeria: [F("crepe")] },
        5: { imagem: F("sorvete-1"), galeria: [F("sorvete-2"), F("sorvete-3")], adicionaisExceto: ["Morango", "Creme de Stikadinho"] },
        6: { imagem: F("shake-maracuja"), galeria: [F("shake-morango"), F("shake-pacoca"), F("shake-ovomaltine")] },
      };
      const fotoSabor = { "Morango": F("shake-morango"), "Paçoca": F("shake-pacoca"), "Ovomaltine": F("shake-ovomaltine"), "Maracujá": F("shake-maracuja") };

      for (const [id, campos] of Object.entries(produtos)) {
        const ref = db.collection("produtos").doc(id);
        const doc = await ref.get();
        if (!doc.exists) continue;
        const dados = { ...campos, atualizadoEm: agora };
        if (id === "6") {
          const oi = doc.data().opcaoInclusa;
          if (oi && Array.isArray(oi.opcoes)) dados.opcaoInclusa = { ...oi, imagens: oi.opcoes.map((o) => fotoSabor[o] || null) };
        }
        await ref.update(dados);
      }

      const categorias = {
        acai:         { foto: F("capa-acai"), ordem: 1 },
        "crepe-copo": { id: "crepe-copo", nome: "Crepe no copo", icone: "fa-ice-cream", foto: F("capa-crepe-copo"), ordem: 2 },
        crepes:       { foto: F("capa-crepe"), ordem: 3 },
        sorvetes:     { foto: F("capa-sorvete"), ordem: 4 },
        milkshake:    { foto: F("capa-milkshake"), ordem: 5 },
      };
      for (const [id, campos] of Object.entries(categorias)) {
        await db.collection("categorias").doc(id).set(campos, { merge: true });
      }

      const cfg = (await cfgRef.get()).data() || {};
      const lista = Array.isArray(cfg.adicionaisLoja) ? [...cfg.adicionaisLoja] : [];
      for (const n of [{ nome: "Morango", preco: 3.5 }, { nome: "Creme de Stikadinho", preco: 4.5 }]) {
        const i = lista.findIndex((a) => String(a.nome).trim().toLowerCase() === n.nome.toLowerCase());
        if (i >= 0) lista[i] = { ...lista[i], preco: n.preco }; else lista.push(n);
      }
      await cfgRef.set({ adicionaisLoja: lista, precoAcaiPuro: 2 }, { merge: true });
    },
  },
];

async function aplicarAtualizacoesBanco(db) {
  try {
    const cfgRef = db.collection("configuracoes").doc("geral");
    const feitas = new Set(((await cfgRef.get()).data() || {}).atualizacoesAplicadas || []);
    for (const a of ATUALIZACOES_BANCO) {
      if (feitas.has(a.id)) continue;
      try {
        await a.aplicar(db, cfgRef);
        await cfgRef.set({ atualizacoesAplicadas: firebase.firestore.FieldValue.arrayUnion(a.id) }, { merge: true });
        console.info("[atualizações] aplicada:", a.id);
      } catch (e) {
        console.warn("[atualizações] falhou, tenta de novo no próximo login:", a.id, e);
      }
    }
  } catch (e) {
    console.warn("[atualizações] não foi possível verificar:", e);
  }
}
