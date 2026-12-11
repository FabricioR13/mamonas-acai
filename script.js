// Tamanho de cada copo de um combo pelo nome do tamanho: "2 açaís de 400ml + 1 de 300ml"
// → ["400ml", "400ml", "300ml"]. Sem composição no nome, repete o tamanho único em todos.
const tamanhosDosCopos = (nome, copos) => {
    let lista = [];
    [...String(nome || "").matchAll(/(\d+)\s*(?:a[çc]a[ií]s?\s*)?de\s*(\d+)\s*(ml|l)\b/gi)]
        .forEach((m) => { for (let k = 0; k < Number(m[1]); k++) lista.push(m[2] + (m[3].toLowerCase() === "l" ? "L" : "ml")); });
    if (lista.length !== copos) {
        const unico = (String(nome || "").match(/\d+\s*ml|\b\d+\s*l\b/i) || [""])[0].replace(/\s+/g, "").replace(/^(\d+)l$/i, "$1L");
        lista = Array(copos).fill(unico);
    }
    return lista;
};

// ─── FIREBASE CONFIG ──────────────────────────────────────────────────────────
const firebaseConfig = {
  // Projeto Firebase do Mamona's Açaí (reaproveitado do antigo "candidos-calcados", renomeado para mamonas-acai)
  // ATENÇÃO: não usar "mamonas-acai" (ID antigo, é da Olimpo) nem "acai-da-bru" (é da Bruna).
  apiKey: "AIzaSyCBV_DiRY2dO3wH2Irf2M0uuRsdspVvvjo",
  authDomain: "candidos-calcados.firebaseapp.com",
  projectId: "candidos-calcados",
  storageBucket: "candidos-calcados.firebasestorage.app",
  messagingSenderId: "157510764351",
  appId: "1:157510764351:web:0391eb99f95e14ae94b58a"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
// ─────────────────────────────────────────────────────────────────────────────

// ─── CRÉDITO DO PRODUTOR (TF SOLUTIONS) ────────────────────────────────────────
// WhatsApp da TF Solutions, produtora deste site/sistema — usado só no link de
// crédito do rodapé (não é dado da loja, não vem do Firestore).
const TF_SOLUTIONS_WHATSAPP = "5551982165186";
// ─────────────────────────────────────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", async () => {
    // --- SELETORES GLOBAIS ---
    const cartIcon = document.querySelector(".cart-icon"),
        cartSidebar = document.querySelector(".cart-sidebar"),
        cartOverlay = document.querySelector(".cart-overlay"),
        closeCartBtn = document.querySelector(".close-cart-btn"),
        cartBody = document.querySelector(".cart-body"),
        cartBadge = document.querySelector(".cart-badge"),
        cartIconTotalElem = document.getElementById("cart-icon-total");
    const deliveryToggleBtns = document.querySelectorAll(".delivery-btn");
    const deliveryForm = document.getElementById("delivery-form-container"),
        pickupForm = document.getElementById("pickup-form-container");
    const trocoContainer = document.getElementById("troco-container");
    const couponInput = document.getElementById("coupon-input"),
        applyCouponBtn = document.getElementById("apply-coupon-btn"),
        couponFeedback = document.getElementById("coupon-feedback");
    const subtotalElem = document.getElementById("cart-subtotal"),
        cartDiscountElem = document.getElementById("cart-discount"),
        discountLineElem = document.querySelector(".discount-line"),
        totalElem = document.getElementById("cart-total");
    const finishOrderBtn = document.getElementById("finish-order-btn"),
        finishOrderTotalElem = document.getElementById("finish-order-total");
    // Seletores da barra inferior
    const viewCartBanner = document.querySelector(".view-cart-banner");
    const bannerTotalElem = document.getElementById("banner-total");
    const viewCartBannerBtn = document.querySelector(".view-cart-banner-btn");

    // Seletores das etapas do carrinho (1: itens, 2: entrega/retirada, 3: pagamento,
    // 4: identificação, 5: resumo — mais a tela de sucesso, fora da numeração)
    const cartStepsIndicator = document.getElementById("cart-steps-indicator"),
        cartStepsWrap = document.querySelector(".cart-steps-wrap"),
        cartSteps = document.querySelectorAll(".cart-step[data-step]"),
        cartStepDots = document.querySelectorAll(".cart-step-dot"),
        cartItemsCountElem = document.getElementById("cart-items-count"),
        cartStep1TotalElem = document.getElementById("cart-step1-total-valor"),
        cartNavButtons = document.getElementById("cart-nav-buttons"),
        cartNavVoltar = document.getElementById("cart-nav-voltar"),
        cartNavAvancar = document.getElementById("cart-nav-avancar"),
        cartNavAvancarTotalElem = document.getElementById("cart-nav-avancar-total"),
        cartStepSucesso = document.getElementById("cart-step-sucesso"),
        pedidoSucessoCodigoElem = document.getElementById("pedido-sucesso-codigo"),
        novoPedidoBtn = document.getElementById("cart-btn-novo-pedido"),
        resumoItensBloco = document.getElementById("resumo-itens-bloco"),
        resumoEntregaBloco = document.getElementById("resumo-entrega-bloco"),
        resumoPagamentoBloco = document.getElementById("resumo-pagamento-bloco"),
        resumoIdentificacaoBloco = document.getElementById("resumo-identificacao-bloco");
    let etapaAtual = 1;
    let etapaMaxAlcancada = 1;
    const idsPedidoGerados = new Set();

    // Seletores do modal de detalhes do produto (carrossel de fotos)
    const detailOverlay = document.getElementById("detail-overlay"),
        detailModal = document.getElementById("detail-modal"),
        detailClose = document.getElementById("detail-close"),
        detailTrack = document.getElementById("detail-carousel-track"),
        detailPrev = document.getElementById("detail-prev"),
        detailNext = document.getElementById("detail-next"),
        detailDots = document.getElementById("detail-dots"),
        detailBadgeDestaque = document.getElementById("detail-badge-destaque"),
        detailCodigoEl = document.getElementById("detail-codigo"),
        detailNomeEl = document.getElementById("detail-nome"),
        detailDetailsEl = document.getElementById("detail-details"),
        detailDescricaoEl = document.getElementById("detail-descricao"),
        detailTagEl = document.getElementById("detail-tag"),
        detailPriceEl = document.getElementById("detail-price"),
        detailComprarBtn = document.getElementById("detail-comprar-btn"),
        detailSizeGroup = document.getElementById("detail-size-group"),
        detailSizeSelect = document.getElementById("detail-size-select"),
        detailInclusoGroup = document.getElementById("detail-incluso-group"),
        detailInclusoLabel = document.getElementById("detail-incluso-label"),
        detailInclusoSelect = document.getElementById("detail-incluso-select"),
        detailComplementosGroup = document.getElementById("detail-complementos-group"),
        detailComplementosContador = document.getElementById("detail-complementos-contador"),
        detailComplementosLista = document.getElementById("detail-complementos-lista"),
        detailAdicionaisGroup = document.getElementById("detail-adicionais-group"),
        detailAdicionaisLista = document.getElementById("detail-adicionais-lista");

    // Seletores do logo (ícone padrão ou imagem própria, definida pelo admin)
    const logoImgEl = document.getElementById("logo-img");

    // Seletores para o sistema de filtro
    const searchInput = document.querySelector(".search-input");

    // --- BUSCAS NO FIREBASE EM PARALELO ---
    // Produtos, cupons, categorias e configurações são pedidos todos de uma vez (antes
    // eram um depois do outro, e o celular esperava 4 viagens ao servidor em sequência).
    const _semAviso = (p) => { p.catch(() => {}); return p; };
    const _buscaProdutos = _semAviso(db.collection("produtos").where("ativo", "!=", false).get());
    const _buscaCupons = _semAviso(db.collection("cupons").get());
    const _buscaCategorias = _semAviso(db.collection("categorias").get());
    const _buscaConfig = _semAviso(db.collection("configuracoes").doc("geral").get());

    // --- CARDÁPIO GUARDADO NO CELULAR (abre na hora) ---
    // Quem já visitou a loja vê o cardápio da última visita imediatamente, sem esperar o
    // servidor. Em paralelo, a versão nova é buscada: se nada mudou, fica como está; se a
    // Bru mudou algo (preço, foto, pausa…), a página recarrega uma vez com os dados novos.
    const CHAVE_CARDAPIO = "mamonasacai-cardapio-v2";
    try { localStorage.removeItem("mamonasacai-cardapio-v1"); } catch (e) { /* ignora */ }
    // O servidor manda os campos em ordem diferente a cada vez: ordena antes de comparar/guardar
    const _ordenar = (v) => Array.isArray(v) ? v.map(_ordenar)
        : v && typeof v === "object" ? Object.keys(v).sort().reduce((o, k) => { o[k] = _ordenar(v[k]); return o; }, {})
        : v;
    const _buscaTudo = _semAviso(Promise.all([_buscaProdutos, _buscaCupons, _buscaCategorias, _buscaConfig])
        .then(([p, c, cat, cfg]) => ({
            produtos: p.docs.map((d) => d.data()),
            cupons: c.docs.map((d) => ({ docId: d.id, ...d.data() })),
            categorias: cat.docs.map((d) => d.data()),
            config: cfg.exists ? cfg.data() : null,
        })));
    let _cardapioGuardado = null, _cardapioTexto = "";
    try { _cardapioTexto = localStorage.getItem(CHAVE_CARDAPIO) || ""; _cardapioGuardado = JSON.parse(_cardapioTexto || "null"); } catch (e) { /* sem cache */ }
    if (!_cardapioGuardado || !Array.isArray(_cardapioGuardado.produtos) || !_cardapioGuardado.produtos.length) _cardapioGuardado = null;
    const _guardarCardapio = (texto) => {
        try { localStorage.setItem(CHAVE_CARDAPIO, texto); } catch (e) {
            try { localStorage.removeItem(CHAVE_CARDAPIO); } catch (e2) { /* ignora */ } // celular sem espaço: segue sem cache
        }
    };

    // --- CARREGAR PRODUTOS DO FIREBASE ---
    let produtos = [];
    let _falhouCarregar = false;   // sem internet / limite do dia e sem cardápio guardado no celular
    try {
        produtos = _cardapioGuardado
            ? _cardapioGuardado.produtos.map((p) => ({ ...p }))
            : (await _buscaProdutos).docs.map(d => ({ ...d.data() }));
    } catch (e) {
        console.error("Erro ao carregar produtos do Firebase:", e);
        _falhouCarregar = true;
    }

    // --- CARREGAR CUPONS DO FIREBASE ---
    let coupons = [];
    try {
        coupons = _cardapioGuardado
            ? (_cardapioGuardado.cupons || []).map((c) => ({ ...c }))
            : (await _buscaCupons).docs.map((d) => ({ docId: d.id, ...d.data() }));
    } catch (e) {
        console.error("Erro ao carregar cupons do Firebase:", e);
    }

    // --- CARREGAR CATEGORIAS DO FIREBASE ---
    // A barra de categorias da loja é montada a partir da coleção "categorias":
    // basta cadastrar/editar categorias pelo admin, sem precisar mexer neste arquivo.
    const CATEGORIAS_PADRAO = [
        { id: "promocoes", nome: "Promoções", icone: "fa-tags", ordem: 1 },
        { id: "acai", nome: "Açaí", icone: "fa-bowl-food", ordem: 2 },
        { id: "especiais", nome: "Especiais do Mamona's", icone: "fa-star", ordem: 3 },
        { id: "bebidas", nome: "Bebidas", icone: "fa-bottle-water", ordem: 4 },
    ];
    let categorias = [];
    try {
        categorias = (_cardapioGuardado
            ? (_cardapioGuardado.categorias || [])
            : (await _buscaCategorias).docs.map((d) => ({ ...d.data() })))
            .filter((c) => c.id !== "all"); // "Todos" já é gerado automaticamente
    } catch (e) {
        console.error("Erro ao carregar categorias do Firebase:", e);
    }
    if (!categorias.length) categorias = CATEGORIAS_PADRAO;
    // O Firestore devolve as categorias em ordem alfabética do ID — o campo "ordem"
    // (opcional) define a sequência na loja; sem ele, a categoria vai pro final.
    categorias.sort((a, b) => (a.ordem ?? 99) - (b.ordem ?? 99));

    // --- CARREGAR CONFIGURAÇÕES DA LOJA DO FIREBASE ---
    const CONFIG_PADRAO = {
        nomeLoja: "Mamona's Açaí",
        whatsapp: "5551997619270",
        retiradaDias: [0, 1, 2, 3, 4, 5, 6],
        retiradaHoraInicio: "08:00",
        retiradaHoraFim: "18:00",
        retiradaIntervalo: 60,
        retiradaPausaInicio: "",
        retiradaPausaFim: "",
        bannerUrl: "assets/fundo-hero.jpg",
        // Entrega: taxa por bairro (editável no admin → Configurações)
        taxasEntrega: [
            // Campo Belo: grátis a partir de R$ 20; abaixo disso a taxa ainda não foi definida (a combinar)
            { bairro: "Campo Belo", taxa: null, gratisAcima: 20 },
        ],
        aceitarOutrosBairros: false,
        // Entrega grátis (rua da loja): nomes de rua e/ou CEPs — editável no admin → Configurações
        entregaGratis: [],
        tempoEntrega: "",
        // Cada complemento além dos grátis, em qualquer açaí
        precoComplementoExtra: 0,
        precoAcaiPuro: 0, // açaí puro sem acréscimo (ajustar no painel se cobrarem)
        corPrimaria: "#5B2A86",
        corSecundaria: "#2E1446",
        corDestaque: "#F2C230",
        heroTag: "O açaí mais doido do Brasil!",
        heroTitulo: "Monte do seu jeito",
        heroSubtitulo: "Açaí, crepe no copo, sorvete e milkshake — peça em poucos cliques",
        heroCorFundo: "#2E1446",
        heroCorFundoFim: "#5B2A86",
        logoUrl: "assets/logo.jpg",
        entregaDisponivel: true,
        retiradaDisponivel: false, // o Mamona's só faz entrega (dez/2026)
        sobreNome: "Mamona's Açaí",
        sobreTexto: "Açaí Polpa Norte e Premium, crepes, sorvete e milkshake, tudo montado do seu jeito. Siga a gente no Instagram e fique de olho nas novidades!",
        sobreFoto: "assets/logo.jpg",
        sobreLink: "https://www.instagram.com/mamonas_acai_/",
        googleReviewUrl: "", // botão "Avaliar no Google" (Perfil de Empresa)
        // Horário de funcionamento (admin → Configurações). Desligado = sempre aberto.
        horarioAtivo: true,
        // Minutos depois de fechar em que o cliente ainda pode enviar (avisado de que a loja
        // vai confirmar); o pedido chega marcado no painel. Passou disso, fecha de vez. 0 = fecha na hora.
        toleranciaMin: 60,
        // Horário do Mamona's (dez/2026) — índice 0 = domingo; "00:00" = fecha à meia-noite
        horarios: [
            { aberto: true,  abre: "14:00", fecha: "23:00", pausaIni: "", pausaFim: "" }, // domingo
            { aberto: true,  abre: "18:00", fecha: "23:00", pausaIni: "", pausaFim: "" }, // segunda
            { aberto: true,  abre: "18:00", fecha: "23:00", pausaIni: "", pausaFim: "" }, // terça
            { aberto: false, abre: "18:00", fecha: "23:00", pausaIni: "", pausaFim: "" }, // quarta (fechado)
            { aberto: true,  abre: "18:00", fecha: "23:00", pausaIni: "", pausaFim: "" }, // quinta
            { aberto: true,  abre: "18:00", fecha: "00:00", pausaIni: "", pausaFim: "" }, // sexta
            { aberto: true,  abre: "14:00", fecha: "00:00", pausaIni: "", pausaFim: "" }, // sábado
        ],
        lojaPausada: false, // "Pausar pedidos" no admin (ex.: acabou o açaí)
        pausaMotivo: "rapida", // rapida | demanda | encerrou | outro (mensagem que o cliente vê)
        pausaTexto: "",        // mensagem escrita pela dona (motivo "outro")
        pausaDia: "",          // dia (AAAA-MM-DD) em que "encerrou por hoje" foi marcado: no dia seguinte volta sozinho
        abertoAgoraDia: "",    // "Abrir agora" no painel: neste dia aceita pedidos antes do horário (ou em dia de folga)
    };
    let configLoja = { ...CONFIG_PADRAO };
    try {
        if (_cardapioGuardado) {
            if (_cardapioGuardado.config) configLoja = { ...CONFIG_PADRAO, ..._cardapioGuardado.config };
        } else {
            const configDoc = await _buscaConfig;
            if (configDoc.exists) configLoja = { ...CONFIG_PADRAO, ...configDoc.data() };
        }
    } catch (e) {
        console.error("Erro ao carregar configurações da loja:", e);
    }

    // --- LISTAS DA LOJA (aba "Ingredientes" no admin) ---
    // Produto marcado com "usar os da loja" pega a lista central de complementos/adicionais
    // (menos os itens que foram tirados só dele). Assim, cadastrar ou mudar o preço de um
    // adicional uma vez já vale para todos os açaís.
    const complementosLoja = Array.isArray(configLoja.complementosLoja) ? configLoja.complementosLoja : [];
    const adicionaisLoja = Array.isArray(configLoja.adicionaisLoja) ? configLoja.adicionaisLoja : [];
    const normalizaNome = (t) => String(t || "").trim().toLowerCase();
    produtos = produtos.map((p) => {
        const r = { ...p };
        if (p.usaComplementosLoja && complementosLoja.length) {
            const fora = new Set((p.complementosExceto || []).map(normalizaNome));
            r.complementosLista = complementosLoja.filter((n) => !fora.has(normalizaNome(n)));
        }
        if (p.usaAdicionaisLoja && adicionaisLoja.length) {
            const fora = new Set((p.adicionaisExceto || []).map(normalizaNome));
            r.adicionaisPagos = adicionaisLoja
                .filter((a) => !fora.has(normalizaNome(a.nome)))
                .map((a) => ({ nome: a.nome, preco: Number(a.preco) || 0 }));
        }
        return r;
    });

    // --- ITENS EM FALTA ("Disponível hoje" no admin) ---
    // Complementos/adicionais desligados somem de TODOS os produtos (comparando o nome,
    // sem diferenciar maiúscula/minúscula).
    const emFalta = new Set((Array.isArray(configLoja.indisponiveis) ? configLoja.indisponiveis : [])
        .map((n) => String(n || "").trim().toLowerCase()).filter(Boolean));
    if (emFalta.size) {
        const disponivel = (nome) => !emFalta.has(String(nome || "").trim().toLowerCase());
        produtos = produtos.map((p) => ({
            ...p,
            complementosLista: Array.isArray(p.complementosLista) ? p.complementosLista.filter(disponivel) : p.complementosLista,
            adicionaisPagos: Array.isArray(p.adicionaisPagos) ? p.adicionaisPagos.filter((a) => disponivel(a.nome)) : p.adicionaisPagos,
        }));
    }

    // --- ESTADO DA APLICAÇÃO ---
    // (declarado antes de aplicarConfiguracoesDaLoja porque ela pode ajustar tipoEntrega)
    let carrinho = [],
        tipoEntrega = "delivery",
        appliedCoupon = null;

    // Variáveis de estado para filtros
    // null = todos os produtos (chip "Todos"); senão, o id da categoria escolhida.
    let categoriaAtiva = null;
    let termoBusca = "";

    // Calcula se uma cor hexadecimal é "clara" (pra decidir se o texto por cima
    // dela deve ficar branco ou escuro, e continuar legível).
    const corEhClara = (hex) => {
        const c = (hex || "").replace("#", "");
        if (c.length !== 6) return false;
        const r = parseInt(c.substr(0, 2), 16) / 255,
            g = parseInt(c.substr(2, 2), 16) / 255,
            b = parseInt(c.substr(4, 2), 16) / 255;
        const lin = (v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
        const luminancia = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
        return luminancia > 0.5;
    };

    const aplicarConfiguracoesDaLoja = () => {
        document.title = configLoja.nomeLoja;

        const root = document.documentElement;
        if (configLoja.corPrimaria) root.style.setProperty("--primary-color", configLoja.corPrimaria);
        if (configLoja.corSecundaria) root.style.setProperty("--secondary-color", configLoja.corSecundaria);
        if (configLoja.corDestaque) root.style.setProperty("--accent-color", configLoja.corDestaque);

        const logoTitleEl = document.querySelector(".logo h1");
        if (logoTitleEl) logoTitleEl.textContent = configLoja.nomeLoja;

        // Logo: imagem própria (definida pelo admin) — sem imagem cadastrada, o espaço fica vazio
        if (configLoja.logoUrl) {
            logoImgEl.src = configLoja.logoUrl;
            logoImgEl.alt = configLoja.nomeLoja;
            logoImgEl.hidden = false;
        } else {
            logoImgEl.hidden = true;
        }
        // Com logo cadastrado, o nome em texto fica só para leitores de tela (o logo já traz o nome)
        document.querySelector(".logo")?.classList.toggle("logo--com-imagem", !!configLoja.logoUrl);

        const heroTagEl = document.querySelector(".hero-tag"),
            heroTituloEl = document.querySelector(".hero-content h2"),
            heroSubtituloEl = document.querySelector(".hero-content p"),
            heroSectionEl = document.querySelector(".hero-section");
        if (heroTagEl && configLoja.heroTag) heroTagEl.textContent = configLoja.heroTag;
        if (heroTituloEl && configLoja.heroTitulo) heroTituloEl.textContent = configLoja.heroTitulo;
        if (heroSubtituloEl && configLoja.heroSubtitulo) heroSubtituloEl.textContent = configLoja.heroSubtitulo;
        if (heroSectionEl && configLoja.bannerUrl) {
            // Foto de fundo (definida pelo admin em "Foto de fundo do hero") com uma camada escura
            // por cima, pra manter o texto branco legível — no lugar do degradê de cores.
            heroSectionEl.style.backgroundImage = `linear-gradient(to bottom, rgba(46,20,70,.55), rgba(46,20,70,.8)), url("${configLoja.bannerUrl}")`;
            heroSectionEl.classList.add("hero-section--foto");
            heroSectionEl.classList.remove("hero-section--claro");
        } else if (heroSectionEl && configLoja.heroCorFundo) {
            if (configLoja.heroCorFundoFim) {
                // Degradê entre as duas cores escolhidas pelo admin
                root.style.setProperty("--hero-bg-color", `linear-gradient(135deg, ${configLoja.heroCorFundo}, ${configLoja.heroCorFundoFim})`);
                // Só troca pra texto escuro se as DUAS cores forem claras — com uma cor escura no meio,
                // o texto branco continua legível em praticamente todo o degradê.
                heroSectionEl.classList.toggle("hero-section--claro", corEhClara(configLoja.heroCorFundo) && corEhClara(configLoja.heroCorFundoFim));
            } else {
                root.style.setProperty("--hero-bg-color", configLoja.heroCorFundo);
                // Se a cor escolhida for clara, troca o texto/tag pra tons escuros (senão fica ilegível)
                heroSectionEl.classList.toggle("hero-section--claro", corEhClara(configLoja.heroCorFundo));
            }
        }

        const footerEl = document.querySelector("footer p");
        if (footerEl) {
            const ano = new Date().getFullYear();
            footerEl.textContent = `${ano} - ${configLoja.nomeLoja}. Todos os direitos reservados`;
        }

        // Crédito da TF Solutions (produtora do site/sistema) no rodapé
        const footerCreditLinkEl = document.getElementById("footer-credit-link");
        if (footerCreditLinkEl) {
            const msg = "Olá! Vi o site da " + configLoja.nomeLoja + " e queria saber mais sobre esse site/sistema.";
            footerCreditLinkEl.href = `https://wa.me/${TF_SOLUTIONS_WHATSAPP}?text=${encodeURIComponent(msg)}`;
        }

        const pickupDateInput = document.getElementById("pickup-date");
        if (pickupDateInput) {
            const hoje = new Date();
            pickupDateInput.min = hoje.toISOString().split("T")[0];
        }

        const pickupTimeSelect = document.getElementById("pickup-time");
        if (pickupTimeSelect) {
            const [hIni, mIni] = configLoja.retiradaHoraInicio.split(":").map(Number);
            const [hFim, mFim] = configLoja.retiradaHoraFim.split(":").map(Number);
            const inicioMin = hIni * 60 + mIni;
            const fimMin = hFim * 60 + mFim;
            const passo = configLoja.retiradaIntervalo || 60;
            // Horário bloqueado pelo admin (ex: pausa/compromisso pessoal) — some das opções, se configurado
            let pausaInicioMin = null, pausaFimMin = null;
            if (configLoja.retiradaPausaInicio && configLoja.retiradaPausaFim) {
                const [hPI, mPI] = configLoja.retiradaPausaInicio.split(":").map(Number);
                const [hPF, mPF] = configLoja.retiradaPausaFim.split(":").map(Number);
                pausaInicioMin = hPI * 60 + mPI;
                pausaFimMin = hPF * 60 + mPF;
            }
            let opcoes = `<option value="" disabled selected>Selecione</option>`;
            for (let m = inicioMin; m <= fimMin; m += passo) {
                if (pausaInicioMin !== null && m >= pausaInicioMin && m < pausaFimMin) continue;
                const h = String(Math.floor(m / 60)).padStart(2, "0");
                const min = String(m % 60).padStart(2, "0");
                opcoes += `<option value="${h}:${min}">${h}:${min}</option>`;
            }
            pickupTimeSelect.innerHTML = opcoes;
        }

        // Disponibilidade de Entrega/Retirada (configurável pelo admin, ex: motoboy indisponível no dia)
        const entregaBtn = document.querySelector('.delivery-btn[data-option="delivery"]');
        const pickupBtn = document.querySelector('.delivery-btn[data-option="pickup"]');
        const entregaDisponivel = configLoja.entregaDisponivel !== false;
        const retiradaDisponivel = configLoja.retiradaDisponivel !== false;
        if (entregaBtn) entregaBtn.hidden = !entregaDisponivel;
        if (pickupBtn) pickupBtn.hidden = !retiradaDisponivel;
        // Só uma modalidade (ex: a loja só entrega): esconde a escolha e ajusta o título da etapa
        const umaOpcaoSo = entregaDisponivel !== retiradaDisponivel;
        const toggleEl = document.querySelector("#cart-step-2 .options-toggle");
        if (toggleEl) toggleEl.hidden = umaOpcaoSo;
        const tituloEtapa2 = document.querySelector("#cart-step-2 .cart-step-title");
        if (tituloEtapa2) tituloEtapa2.textContent = umaOpcaoSo
            ? (entregaDisponivel ? "Endereço de entrega" : "Agende a retirada")
            : "Como você quer receber?";
        if (!entregaDisponivel && retiradaDisponivel) {
            tipoEntrega = "pickup";
            entregaBtn?.classList.remove("active");
            entregaBtn?.setAttribute("aria-selected", "false");
            pickupBtn?.classList.add("active");
            pickupBtn?.setAttribute("aria-selected", "true");
            deliveryForm.style.display = "none";
            pickupForm.style.display = "block";
        } else if (entregaDisponivel && !retiradaDisponivel) {
            tipoEntrega = "delivery";
            pickupBtn?.classList.remove("active");
            pickupBtn?.setAttribute("aria-selected", "false");
            entregaBtn?.classList.add("active");
            entregaBtn?.setAttribute("aria-selected", "true");
            pickupForm.style.display = "none";
            deliveryForm.style.display = "block";
        }

        // Seção "Sobre a empreendedora" (opcional — só aparece se houver texto configurado)
        const aboutSection = document.getElementById("about-section");
        if (aboutSection && configLoja.sobreTexto) {
            const aboutNomeEl = document.getElementById("about-nome"),
                aboutTextoEl = document.getElementById("about-texto"),
                aboutPhotoEl = document.getElementById("about-photo");
            aboutNomeEl.textContent = configLoja.sobreNome || "";
            aboutTextoEl.textContent = configLoja.sobreTexto;
            if (configLoja.sobreFoto) {
                aboutPhotoEl.src = configLoja.sobreFoto;
                aboutPhotoEl.alt = configLoja.sobreNome || "";
                aboutPhotoEl.hidden = false;
            } else {
                aboutPhotoEl.hidden = true;
            }
            const aboutLinkEl = document.getElementById("about-link");
            if (aboutLinkEl) {
                if (configLoja.sobreLink) {
                    aboutLinkEl.href = configLoja.sobreLink;
                    aboutLinkEl.hidden = false;
                } else {
                    aboutLinkEl.hidden = true;
                }
            }
            const aboutWhatsappEl = document.getElementById("about-whatsapp-link");
            if (aboutWhatsappEl) {
                if (configLoja.whatsapp) {
                    const msg = "Olá! Vi a loja " + configLoja.nomeLoja + " e gostaria de saber mais.";
                    aboutWhatsappEl.href = `https://wa.me/${configLoja.whatsapp}?text=${encodeURIComponent(msg)}`;
                    aboutWhatsappEl.hidden = false;
                } else {
                    aboutWhatsappEl.hidden = true;
                }
            }
            aboutSection.hidden = false;
            const navSobreEl = document.getElementById("nav-sobre-link");
            if (navSobreEl) navSobreEl.hidden = false;
        }
    };
    aplicarConfiguracoesDaLoja();

    const formatarMoeda = (v) =>
        v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    // Código do produto: usa o código cadastrado pelo admin (etiqueta própria dele) ou,
    // se não tiver, o número sequencial do produto — sempre existe um código pra mostrar,
    // pra facilitar a empreendedora identificar a peça certa na hora de separar o pedido.
    const codigoDoProduto = (p) => p.codigo || `#${p.id}`;
    const getScrollbarWidth = () =>
        window.innerWidth - document.documentElement.clientWidth;
    const lockScroll = () => {
        document.body.style.paddingRight = `${getScrollbarWidth()}px`;
        document.body.classList.add("no-scroll");
    };
    const unlockScroll = () => {
        document.body.style.paddingRight = "";
        document.body.classList.remove("no-scroll");
    };
    const abrirCarrinho = () => {
        cartSidebar.classList.add("show");
        cartOverlay.classList.add("show");
        lockScroll();
    };
    const fecharCarrinho = () => {
        cartSidebar.classList.remove("show");
        cartOverlay.classList.remove("show");
        unlockScroll();
    };

    // --- ETAPAS DO CARRINHO (1: itens · 2: entrega/retirada · 3: pagamento · 4: identificação · 5: resumo) ---
    // Gera um código de pedido de 8 caracteres (2 letras + 6 alfanuméricos), sem usar
    // caracteres fáceis de confundir (O/0, I/1). Não há como garantir 100% de unicidade
    // contra pedidos antigos sem gravar todos os pedidos no Firestore (o que mudaria o
    // schema do banco) — mas o espaço de combinações é enorme (mais de 600 bilhões), então
    // a chance de repetição é desprezível na prática. Dentro da mesma sessão, ainda
    // evitamos repetir gerando de novo em caso de colisão.
    const gerarIdPedido = () => {
        const LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
        const ALFANUM = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        const sorteia = (chars) => chars[Math.floor(Math.random() * chars.length)];
        let id;
        do {
            // Código curto que o cliente vê (ex.: KP7Q2) — não revela quantos pedidos a loja fez no dia
            id = sorteia(LETRAS) + sorteia(LETRAS);
            for (let i = 0; i < 3; i++) id += sorteia(ALFANUM);
        } while (idsPedidoGerados.has(id));
        idsPedidoGerados.add(id);
        return id;
    };

    // Endereço de entrega montado a partir dos campos: "Rua X, 123 — Bairro Y"
    const enderecoCompleto = () => {
        const rua = document.getElementById("delivery-address").value.trim();
        const numero = document.getElementById("delivery-numero").value.trim();
        const selectBairro = document.getElementById("delivery-bairro");
        const bairro = selectBairro.value === "__outro"
            ? document.getElementById("delivery-bairro-outro").value.trim()
            : selectBairro.value;
        return `${rua}${numero ? `, ${numero}` : ""}${bairro ? ` — ${bairro}` : ""}`;
    };

    const validarCampos = (ids) => {
        let valid = true;
        ids.forEach((id) => {
            const el = document.getElementById(id);
            if (!el) return;
            let isFieldValid = el.value.trim() !== "";

            // CEP é opcional: vazio vale; preenchido precisa ter os 8 dígitos
            if (id === "delivery-cep") {
                const digitos = el.value.replace(/\D/g, "").length;
                isFieldValid = digitos === 0 || digitos === 8;
            }
            // Celular: DDD + 9 dígitos = 11 números, nem mais nem menos
            // e o 3º número é 9 (celular, porque o pedido segue pelo WhatsApp)
            if (id.includes("telefone") && isFieldValid) {
                const d = el.value.replace(/\D/g, "");
                isFieldValid = d.length === 11 && d[2] === "9";
            }

            if (id.includes("nome") && isFieldValid) {
                if (el.value.trim().split(" ").filter((word) => word).length < 2) {
                    isFieldValid = false;
                }
            }

            if (!isFieldValid) {
                el.classList.add("error");
                valid = false;
            } else {
                el.classList.remove("error");
            }
        });
        if (!valid) {
            alert("Confira os campos marcados em vermelho. O celular precisa ter DDD + 9 dígitos, e o CEP (se preenchido) 8 dígitos.");
        }
        return valid;
    };

    const validarEtapaAtual = () => {
        if (etapaAtual === 1) {
            if (carrinho.length === 0) {
                alert("Seu carrinho está vazio. Adicione produtos antes de continuar.");
                return false;
            }
            return true;
        }
        if (etapaAtual === 2) {
            if (tipoEntrega === "pickup") {
                const dataInput = document.getElementById("pickup-date");
                if (dataInput.value) {
                    const [ano, mes, dia] = dataInput.value.split("-").map(Number);
                    const diaSemana = new Date(ano, mes - 1, dia).getDay();
                    if (!configLoja.retiradaDias.includes(diaSemana)) {
                        dataInput.classList.add("error");
                        alert("A loja não realiza retiradas no dia selecionado. Escolha outra data.");
                        return false;
                    }
                }
                return validarCampos(["pickup-date", "pickup-time"]);
            }
            return validarCampos(["delivery-cep", "delivery-address", "delivery-numero", "delivery-bairro",
                ...(document.getElementById("delivery-bairro").value === "__outro" ? ["delivery-bairro-outro"] : [])]);
        }
        if (etapaAtual === 4) {
            return validarCampos(["identificacao-nome", "identificacao-telefone"]);
        }
        return true;
    };

    const renderResumo = () => {
        const subtotal = carrinho.reduce((acc, item) => acc + item.preco * item.quantidade, 0);
        const discountAmount = calcularDesconto(subtotal);

        resumoItensBloco.innerHTML = `
            <h5>Itens (${carrinho.reduce((acc, i) => acc + i.quantidade, 0)})</h5>
            <ul class="resumo-lista">
                ${carrinho.map((item) => `
                    <li>
                        <span>${item.quantidade}x [${codigoDoProduto(item)}] ${item.nome}${detalhesDoItem(item).length ? ` (${detalhesDoItem(item).join(" · ")})` : ""}</span>
                        <span class="resumo-item-valor">${formatarMoeda(item.preco * item.quantidade)}</span>
                    </li>`).join("")}
            </ul>`;

        if (tipoEntrega === "delivery") {
            const cep = document.getElementById("delivery-cep").value.trim();
            resumoEntregaBloco.innerHTML = `
                <h5>Entrega</h5>
                <p>Endereço: ${enderecoCompleto()}</p>
                ${cep ? `<p>CEP: ${cep}</p>` : ""}
                <p>Taxa de entrega: ${textoTaxaEntrega()}</p>
                ${configLoja.tempoEntrega ? `<p>Tempo estimado: ${configLoja.tempoEntrega}</p>` : ""}`;
        } else {
            const dataInput = document.getElementById("pickup-date").value;
            const hora = document.getElementById("pickup-time").value;
            let dataFormatada = "";
            if (dataInput) {
                const [year, month, day] = dataInput.split("-");
                dataFormatada = `${day}/${month}/${year}`;
            }
            resumoEntregaBloco.innerHTML = `
                <h5>Retirada</h5>
                <p>Data: ${dataFormatada}</p>
                <p>Hora: ${hora}</p>`;
        }

        const paymentMethod = document.querySelector('input[name="payment"]:checked')?.value || "";
        const precisaTalher = document.getElementById("talher-checkbox")?.checked;
        const observacoes = document.getElementById("observacoes-input")?.value.trim();
        let pagamentoHtml = `<h5>Pagamento</h5><p>${paymentMethod}`;
        if (paymentMethod === "Dinheiro") {
            const troco = document.getElementById("troco-para").value;
            pagamentoHtml += troco ? ` (Troco para R$ ${troco})` : " (Não precisa de troco)";
        }
        pagamentoHtml += "</p>";
        if (appliedCoupon) pagamentoHtml += `<p>Cupom: ${appliedCoupon.codigo} (- ${formatarMoeda(discountAmount)})</p>`;
        if (precisaTalher) pagamentoHtml += `<p>Colher/canudo descartável: Sim</p>`;
        if (observacoes) pagamentoHtml += `<p>Observações: ${observacoes}</p>`;
        resumoPagamentoBloco.innerHTML = pagamentoHtml;

        const nome = document.getElementById("identificacao-nome").value;
        const telefone = document.getElementById("identificacao-telefone").value;
        resumoIdentificacaoBloco.innerHTML = `
            <h5>Seus dados</h5>
            <p>${nome}</p>
            <p>${telefone}</p>`;
    };

    const mostrarEtapa = (n) => {
        etapaAtual = n;
        if (n > etapaMaxAlcancada) etapaMaxAlcancada = n;
        cartSteps.forEach((el) => { el.hidden = Number(el.dataset.step) !== n; });
        cartStepDots.forEach((dot) => {
            const step = Number(dot.dataset.step);
            dot.classList.toggle("active", step === n);
            // "done" também controla se o ponto é clicável (CSS: cursor:pointer só em .done) —
            // por isso usa etapaMaxAlcancada (até onde o cliente já validou), não só "step < n".
            dot.classList.toggle("done", step !== n && step <= etapaMaxAlcancada);
        });
        cartNavVoltar.hidden = n === 1;
        cartNavAvancar.hidden = n === 5;
        finishOrderBtn.hidden = n !== 5;
        if (n === 5) renderResumo();
        cartStepsWrap.scrollTop = 0;
    };

    const mostrarSucesso = (pedidoId) => {
        cartSteps.forEach((el) => { el.hidden = true; });
        cartStepsIndicator.hidden = true;
        cartNavButtons.hidden = true;
        pedidoSucessoCodigoElem.textContent = pedidoId;
        cartStepSucesso.hidden = false;
        cartStepsWrap.scrollTop = 0;
    };

    const iniciarNovoPedido = () => {
        carrinho = [];
        appliedCoupon = null;
        couponInput.value = "";
        couponFeedback.textContent = "";
        couponFeedback.classList.remove("success", "error");
        const talherCheckbox = document.getElementById("talher-checkbox");
        if (talherCheckbox) talherCheckbox.checked = false;
        const observacoesInput = document.getElementById("observacoes-input");
        if (observacoesInput) observacoesInput.value = "";
        atualizarCarrinho();
        cartStepsIndicator.hidden = false;
        cartNavButtons.hidden = false;
        cartStepSucesso.hidden = true;
        etapaMaxAlcancada = 1;
        mostrarEtapa(1);
        fecharCarrinho();
    };

    // --- MODAL DE DETALHES DO PRODUTO (carrossel de fotos) ---
    // Mostra a foto principal + fotos extras (campo "galeria", cadastrado no admin) num
    // carrossel, além dos detalhes do produto. Abre ao clicar na foto do card.
    let detailFotos = [];
    let detailIndice = 0;
    let detailProdutoAtual = null;

    const renderDetailCarrossel = () => {
        detailTrack.innerHTML = detailFotos
            .map((src) => `<img src="${src}" alt="${detailProdutoAtual ? detailProdutoAtual.nome : ""}">`)
            .join("");
        const multiplas = detailFotos.length > 1;
        detailPrev.hidden = !multiplas;
        detailNext.hidden = !multiplas;
        detailDots.hidden = !multiplas;
        if (multiplas) {
            detailDots.innerHTML = detailFotos
                .map((_, i) => `<span data-i="${i}"></span>`)
                .join("");
        }
        atualizarPosicaoCarrossel();
    };

    const atualizarPosicaoCarrossel = () => {
        detailTrack.style.transform = `translateX(-${detailIndice * 100}%)`;
        detailDots.querySelectorAll("span").forEach((dot, i) => {
            dot.classList.toggle("active", i === detailIndice);
        });
    };

    const moverCarrossel = (delta) => {
        if (!detailFotos.length) return;
        detailIndice = (detailIndice + delta + detailFotos.length) % detailFotos.length;
        atualizarPosicaoCarrossel();
    };

    // Normaliza as opções de "tamanhos" do produto — sempre devolve pelo menos um
    // tamanho (mesmo produtos sem variação viram um único tamanho "padrão" internamente,
    // pra não precisar duplicar lógica de preço/complementos em outro lugar).
    const tamanhosDoProduto = (produto) => {
        if (Array.isArray(produto.tamanhos) && produto.tamanhos.length) return produto.tamanhos;
        return [{ nome: null, preco: Number(produto.preco) || 0, complementosGratis: 0 }];
    };

    // Estado da seleção atual no modal de detalhes (reseta toda vez que abre um produto)
    let detailTamanhoIdx = 0;
    // Complementos escolhidos POR COPO: produto normal tem 1 copo; combo (campo "copos",
    // ex: Combo Casal = 2) tem um bloco de complementos pra cada copo.
    let detailComplementosPorCopo = [[]];
    // Adicionais também por copo: no combo, cada açaí tem os seus (o 1º pode ter Nutella e o 2º não)
    let detailAdicionaisPorCopo = [[]];
    // "Só açaí puro" por copo: o cliente marca quando não quer complemento nenhum (tem acréscimo)
    let detailPuroPorCopo = [false];
    // Editando um item que já está no carrinho (chave do item) — null quando é um produto novo
    let editandoChave = null;
    const adicionaisSelecionadosTodos = () => detailAdicionaisPorCopo.flat();

    const detailTamanhoAtual = () => {
        const tamanhos = tamanhosDoProduto(detailProdutoAtual);
        return tamanhos[detailTamanhoIdx] || tamanhos[0];
    };
    const coposDoProduto = (produto) => Math.max(1, Number(produto?.copos) || 1);
    // Preço de cada complemento além dos grátis. Vale para qualquer açaí: usa o valor do
    // produto (campo "precoComplementoExtra") ou o padrão da loja (Configurações). 0 = não permite extra.
    const precoComplementoExtra = (produto) => {
        const v = produto?.precoComplementoExtra ?? configLoja.precoComplementoExtra;
        return Number(v) > 0 ? Number(v) : 0;
    };
    const limiteGratisPorCopo = () => Number(detailTamanhoAtual()?.complementosGratis) || 0;
    // Acréscimo do açaí puro (sem complementos): campo do produto, senão o da loja, senão R$ 3
    // "Só açaí puro" só faz sentido no açaí: crepe, sorvete e shake não têm essa opção
    const ehAcai = (produto) => produto?.categoria === "acai" || produto?.categoria === "promocoes";
    const temEscolhaComplementos = (produto) => ehAcai(produto) && Array.isArray(produto?.complementosLista) && produto.complementosLista.length > 0
        && limiteGratisPorCopo() > 0 && !/puro/i.test(produto?.nome || "");
    const precoAcaiPuro = (produto) => {
        const v = produto?.precoAcaiPuro ?? configLoja.precoAcaiPuro;
        return v === undefined || v === null || v === "" ? 3 : Math.max(0, Number(v) || 0);
    };
    const qtdCoposPuros = () => temEscolhaComplementos(detailProdutoAtual) ? detailPuroPorCopo.filter(Boolean).length : 0;
    const qtdComplementosExtras = () => {
        const limite = limiteGratisPorCopo();
        return detailComplementosPorCopo.reduce((acc, sel) => acc + Math.max(0, sel.length - limite), 0);
    };

    const detailPrecoUnitario = () => {
        const base = detailTamanhoAtual()?.preco || 0;
        const adicionais = adicionaisSelecionadosTodos().reduce((acc, a) => acc + (Number(a.preco) || 0), 0);
        const extras = qtdComplementosExtras() * precoComplementoExtra(detailProdutoAtual);
        return base + adicionais + extras + qtdCoposPuros() * precoAcaiPuro(detailProdutoAtual);
    };

    const renderDetailComplementos = () => {
        const lista = Array.isArray(detailProdutoAtual?.complementosLista) ? detailProdutoAtual.complementosLista : [];
        const limite = limiteGratisPorCopo();
        const precoExtra = precoComplementoExtra(detailProdutoAtual);
        const copos = coposDoProduto(detailProdutoAtual);
        if (!lista.length || limite <= 0) { detailComplementosGroup.hidden = true; return; }
        detailComplementosGroup.hidden = false;
        // Nome da lista por produto (ex.: "Recheios" no crepe, "Caldas grátis" no shake)
        const tituloEl = document.getElementById("detail-complementos-titulo");
        if (tituloEl) tituloEl.textContent = detailProdutoAtual.rotuloComplementos || "Complementos";

        const dicaEl = document.getElementById("detail-complementos-dica");
        if (dicaEl) {
            dicaEl.textContent = `${limite} grátis${copos > 1 ? " por copo" : ""}`
                + (precoExtra ? ` · cada complemento a mais + ${formatarMoeda(precoExtra)}` : "");
        }

        const contador = (sel) => {
            const extras = Math.max(0, sel.length - limite);
            return extras ? `${limite}/${limite} grátis + ${extras} extra${extras > 1 ? "s" : ""}` : `${sel.length}/${limite}`;
        };
        const precoPuro = precoAcaiPuro(detailProdutoAtual);
        const puroHtml = (copoIdx) => {
            if (!temEscolhaComplementos(detailProdutoAtual)) return "";
            const on = !!detailPuroPorCopo[copoIdx];
            return `<label class="detail-checklist-item opcao-puro${on ? " selecionado" : ""}">
                    <span class="detail-checklist-item-nome"><input type="checkbox" data-puro="${copoIdx}" ${on ? "checked" : ""}> Só açaí puro, sem complementos</span>
                    ${precoPuro ? `<span class="detail-checklist-item-preco">+ ${formatarMoeda(precoPuro)}</span>` : ""}
                </label>`;
        };
        const itensHtml = (sel, copoIdx) => {
            const atingiuLimite = sel.length >= limite;
            return puroHtml(copoIdx) + lista.map((nome) => {
                const marcado = sel.includes(nome);
                // Sem preço de extra configurado, mantém o comportamento antigo: trava no limite grátis
                const desabilitado = !!detailPuroPorCopo[copoIdx] || (!marcado && atingiuLimite && !precoExtra);
                const ehExtra = !marcado && atingiuLimite && precoExtra;
                return `<label class="detail-checklist-item${marcado ? " selecionado" : ""}${desabilitado ? " desabilitado" : ""}">
                    <span class="detail-checklist-item-nome"><input type="checkbox" data-copo="${copoIdx}" data-complemento="${nome}" ${marcado ? "checked" : ""} ${desabilitado ? "disabled" : ""}> ${nome}</span>
                    ${ehExtra ? `<span class="detail-checklist-item-preco">+ ${formatarMoeda(precoExtra)}</span>` : ""}
                </label>`;
            }).join("");
        };

        detailComplementosLista.classList.toggle("multi-copos", copos > 1);
        const temAdicionais = Array.isArray(detailProdutoAtual?.adicionaisPagos) && detailProdutoAtual.adicionaisPagos.length > 0;
        if (copos > 1) {
            detailComplementosContador.textContent = "";
            const tamCopos = tamanhosDosCopos(detailTamanhoAtual()?.nome || "", copos);
            detailComplementosLista.innerHTML = detailComplementosPorCopo.map((sel, i) => `
                <div class="copo-bloco" data-copo-bloco="${i}">
                    <p class="copo-titulo"><i class="fa-solid fa-ice-cream" aria-hidden="true"></i> ${i + 1}º açaí${tamCopos[i] ? ` (${tamCopos[i]})` : ""}</p>
                    <p class="copo-subtitulo">Complementos
                        <span class="detail-option-counter${sel.length >= limite ? " limite-atingido" : ""}">${contador(sel)}</span></p>
                    <div class="detail-checklist">${itensHtml(sel, i)}</div>
                    ${temAdicionais ? `
                    <p class="copo-subtitulo">Adicionais do ${i + 1}º açaí <span>(opcional)</span></p>
                    <div class="detail-checklist">${adicionaisHtml(i)}</div>` : ""}
                </div>`).join("");
        } else {
            const sel = detailComplementosPorCopo[0];
            detailComplementosContador.textContent = `(${contador(sel)})`;
            detailComplementosContador.classList.toggle("limite-atingido", sel.length >= limite);
            detailComplementosLista.innerHTML = itensHtml(sel, 0);
        }
    };

    const adicionaisHtml = (copoIdx) => {
        const lista = Array.isArray(detailProdutoAtual?.adicionaisPagos) ? detailProdutoAtual.adicionaisPagos : [];
        const sel = detailAdicionaisPorCopo[copoIdx] || [];
        // Açaí puro é só o açaí: adicionais ficam bloqueados nesse copo
        const bloqueado = temEscolhaComplementos(detailProdutoAtual) && !!detailPuroPorCopo[copoIdx];
        return lista.map((item) => {
            const marcado = sel.some((a) => a.nome === item.nome);
            return `<label class="detail-checklist-item${marcado ? " selecionado" : ""}${bloqueado ? " desabilitado" : ""}">
                <span class="detail-checklist-item-nome"><input type="checkbox" data-copo="${copoIdx}" data-adicional="${item.nome}" ${marcado ? "checked" : ""} ${bloqueado ? "disabled" : ""}> ${item.nome}</span>
                <span class="detail-checklist-item-preco">+ ${formatarMoeda(Number(item.preco) || 0)}</span>
            </label>`;
        }).join("");
    };

    const renderDetailAdicionais = () => {
        const lista = Array.isArray(detailProdutoAtual?.adicionaisPagos) ? detailProdutoAtual.adicionaisPagos : [];
        // No combo os adicionais ficam dentro do bloco de cada açaí (ver renderDetailComplementos)
        if (!lista.length || coposDoProduto(detailProdutoAtual) > 1) { detailAdicionaisGroup.hidden = true; return; }
        detailAdicionaisGroup.hidden = false;
        detailAdicionaisLista.innerHTML = adicionaisHtml(0);
    };

    const atualizarPrecoDetalhe = () => {
        detailPriceEl.textContent = formatarMoeda(detailPrecoUnitario());
    };

    const abrirDetalhe = (produtoId, itemEditado) => {
        const produto = produtos.find((p) => p.id === produtoId);
        if (!produto) return;
        detailProdutoAtual = produto;
        detailFotos = [produto.imagem, ...(Array.isArray(produto.galeria) ? produto.galeria : [])].filter(Boolean);
        detailIndice = 0;
        renderDetailCarrossel();

        const seloP = seloDe(produto);
        detailBadgeDestaque.hidden = !seloP;
        if (seloP) {
            detailBadgeDestaque.className = `detail-badge-destaque selo-${seloP}`;
            detailBadgeDestaque.innerHTML = `<i class="fa-solid ${SELOS[seloP].icone}" aria-hidden="true"></i> ${SELOS[seloP].nome}`;
        }
        detailCodigoEl.textContent = `Código: ${codigoDoProduto(produto)}`;
        detailNomeEl.textContent = produto.nome;
        detailDetailsEl.hidden = true;

        detailDescricaoEl.textContent = produto.descricao || "";

        const esgotado = produto.estoque !== undefined && produto.estoque !== null && Number(produto.estoque) <= 0;
        if (esgotado) {
            detailTagEl.textContent = "Esgotado";
            detailTagEl.className = "product-tag tag-esgotado";
            detailTagEl.hidden = false;
        } else if (produto.disponibilidade === "encomenda") {
            detailTagEl.textContent = `Sob encomenda${produto.prazoDias ? ` · ${produto.prazoDias} dias` : ""}`;
            detailTagEl.className = "product-tag tag-encomenda";
            detailTagEl.hidden = false;
        } else {
            detailTagEl.hidden = true;
        }

        // Reseta a seleção sempre que abre um produto
        detailTamanhoIdx = 0;
        detailComplementosPorCopo = Array.from({ length: coposDoProduto(produto) }, () => []);
        detailAdicionaisPorCopo = Array.from({ length: coposDoProduto(produto) }, () => []);
        detailPuroPorCopo = Array.from({ length: coposDoProduto(produto) }, () => false);

        const tamanhos = tamanhosDoProduto(produto);
        const temTamanhos = tamanhos.length > 1;
        if (temTamanhos) {
            // Tamanho esgotado (estoque do admin) aparece desabilitado
            const tamEsg = Array.isArray(produto.tamanhosEsgotados) ? produto.tamanhosEsgotados : [];
            // Linha do tamanho (ex.: "Polpa Norte · 330ml" → linha "Polpa Norte", mostra "330ml").
            // Vem do próprio nome, então continua agrupado depois de editar o produto no painel.
            const partesTam = (t) => {
                const m = String(t.nome || "").split(" · ");
                return m.length > 1 ? { linha: m[0].trim(), rotulo: m.slice(1).join(" · ").trim() } : { linha: t.linha || "", rotulo: t.rotulo || t.nome };
            };
            // Mostra a linha junto ("Premium 440ml"), para ficar claro com a lista fechada
            const opcaoTam = (t, i) => { const pt = partesTam(t); return `<option value="${i}" ${tamEsg.includes(t.nome) ? "disabled" : ""}>${pt.linha ? `${pt.linha} ${pt.rotulo}` : pt.rotulo} — ${formatarMoeda(t.preco)}${tamEsg.includes(t.nome) ? " (esgotado)" : ""}</option>`; };
            const linhas = [...new Set(tamanhos.map((t) => partesTam(t).linha).filter(Boolean))];
            detailSizeSelect.innerHTML = linhas.length
                ? linhas.map((l) => `<optgroup label="${l}">${tamanhos.map((t, i) => partesTam(t).linha === l ? opcaoTam(t, i) : "").join("")}</optgroup>`).join("")
                  + tamanhos.map((t, i) => partesTam(t).linha ? "" : opcaoTam(t, i)).join("")
                : tamanhos.map(opcaoTam).join("");
            const primeiroLivre = Math.max(0, tamanhos.findIndex((t) => !tamEsg.includes(t.nome)));
            detailSizeSelect.value = String(primeiroLivre);
            detailTamanhoIdx = primeiroLivre;
            detailSizeGroup.hidden = false;
        } else {
            detailSizeGroup.hidden = true;
        }

        if (produto.opcaoInclusa && Array.isArray(produto.opcaoInclusa.opcoes) && produto.opcaoInclusa.opcoes.length) {
            detailInclusoLabel.textContent = produto.opcaoInclusa.label || "Escolha uma opção";
            detailInclusoSelect.innerHTML =
                `<option value="" selected disabled>Escolha</option>` +
                produto.opcaoInclusa.opcoes.map((o) => {
                    const esg = Array.isArray(produto.opcoesEsgotadas) && produto.opcoesEsgotadas.includes(o);
                    return `<option value="${o}" ${esg ? "disabled" : ""}>${o}${esg ? " (esgotado)" : ""}</option>`;
                }).join("");
            detailInclusoGroup.hidden = false;
        } else {
            detailInclusoGroup.hidden = true;
        }

        // Editar item do carrinho: volta com o que o cliente já tinha escolhido
        editandoChave = itemEditado ? itemEditado._chave : null;
        if (itemEditado) {
            const nomeTam = itemEditado.tamanhoSelecionado || itemEditado.nomeTamanhoBase;
            const idxTam = tamanhos.findIndex((t) => t.nome === nomeTam);
            if (idxTam >= 0) { detailTamanhoIdx = idxTam; if (temTamanhos) detailSizeSelect.value = String(idxTam); }
            if (!detailInclusoGroup.hidden && itemEditado.opcaoInclusaSelecionada) {
                detailInclusoSelect.value = itemEditado.opcaoInclusaSelecionada;
                detailInclusoSelect.dispatchEvent(new Event("change"));
            }
            const copos = coposDoProduto(produto);
            const lista = Array.isArray(produto.complementosLista) ? produto.complementosLista : [];
            const compPorCopo = itemEditado.complementosPorCopo || [itemEditado.complementosSelecionados || []];
            const adicPorCopo = itemEditado.adicionaisPorCopo || [itemEditado.adicionaisSelecionados || []];
            const pagos = Array.isArray(produto.adicionaisPagos) ? produto.adicionaisPagos : [];
            detailComplementosPorCopo = Array.from({ length: copos }, (_, i) => (compPorCopo[i] || []).filter((c) => lista.includes(c)));
            // Pega o preço de hoje do adicional (se mudou no painel, vale o novo)
            detailAdicionaisPorCopo = Array.from({ length: copos }, (_, i) => (adicPorCopo[i] || []).map((a) => pagos.find((x) => x.nome === a.nome)).filter(Boolean));
            detailPuroPorCopo = Array.from({ length: copos }, (_, i) => !!itemEditado.acaiPuroPorCopo?.[i]);
        }

        renderDetailComplementos();
        renderDetailAdicionais();
        atualizarPrecoDetalhe();

        detailComprarBtn.disabled = esgotado;
        detailComprarBtn.textContent = esgotado ? "Esgotado" : (itemEditado ? "Salvar alterações" : "Adicionar ao carrinho");

        detailOverlay.classList.add("show");
        detailModal.classList.add("show");
        lockScroll();
    };

    const fecharDetalhe = () => {
        detailOverlay.classList.remove("show");
        detailModal.classList.remove("show");
        detailProdutoAtual = null;
        unlockScroll();
        if (editandoChave) { editandoChave = null; abrirCarrinho(); }
    };

    detailClose.addEventListener("click", fecharDetalhe);
    detailOverlay.addEventListener("click", fecharDetalhe);
    detailPrev.addEventListener("click", () => moverCarrossel(-1));
    detailNext.addEventListener("click", () => moverCarrossel(1));
    detailDots.addEventListener("click", (e) => {
        const dot = e.target.closest("span[data-i]");
        if (!dot) return;
        detailIndice = Number.parseInt(dot.dataset.i);
        atualizarPosicaoCarrossel();
    });

    // Opção inclusa com foto por opção (ex: sabor do sorvete) → mostra a foto do sabor escolhido
    detailInclusoSelect.addEventListener("change", () => {
        const oi = detailProdutoAtual && detailProdutoAtual.opcaoInclusa;
        if (!oi || !Array.isArray(oi.imagens)) return;
        const foto = oi.imagens[oi.opcoes.indexOf(detailInclusoSelect.value)];
        const i = detailFotos.indexOf(foto);
        if (i >= 0) { detailIndice = i; atualizarPosicaoCarrossel(); }
    });

    detailSizeSelect.addEventListener("change", () => {
        detailTamanhoIdx = Number(detailSizeSelect.value) || 0;
        // Muda de tamanho pode reduzir o limite de complementos grátis — descarta os que passarem do limite
        // (com complemento extra pago, o que passar do novo limite vira extra; sem ele, corta)
        const novoLimite = limiteGratisPorCopo();
        if (!precoComplementoExtra(detailProdutoAtual)) {
            detailComplementosPorCopo = detailComplementosPorCopo.map((sel) => sel.slice(0, novoLimite));
        }
        renderDetailComplementos();
        atualizarPrecoDetalhe();
    });

    detailComplementosLista.addEventListener("change", (e) => {
        // Adicional marcado dentro do bloco de um açaí do combo
        const inputAdicional = e.target.closest("input[data-adicional]");
        if (inputAdicional) {
            alternarAdicional(inputAdicional);
            const rolagens = [...detailComplementosLista.querySelectorAll(".detail-checklist")].map((l) => l.scrollTop);
            renderDetailComplementos();
            detailComplementosLista.querySelectorAll(".detail-checklist").forEach((l, i) => { l.scrollTop = rolagens[i] || 0; });
            atualizarPrecoDetalhe();
            return;
        }
        const inputPuro = e.target.closest("input[data-puro]");
        const input = inputPuro || e.target.closest("input[data-complemento]");
        if (!input) return;
        if (inputPuro) {
            // Açaí puro: tira os complementos desse copo (os adicionais pagos continuam)
            const i = Number(inputPuro.dataset.puro) || 0;
            detailPuroPorCopo[i] = inputPuro.checked;
            if (inputPuro.checked) { detailComplementosPorCopo[i] = []; detailAdicionaisPorCopo[i] = []; }
            renderDetailAdicionais();
        } else {
        const nome = input.dataset.complemento;
        const copoIdx = Number(input.dataset.copo) || 0;
        let sel = detailComplementosPorCopo[copoIdx] || [];
        if (input.checked) {
            if (!sel.includes(nome)) sel = [...sel, nome];
            detailPuroPorCopo[copoIdx] = false;   // escolheu complemento → não é mais puro
        } else {
            sel = sel.filter((c) => c !== nome);
        }
        detailComplementosPorCopo[copoIdx] = sel;
        }
        // Mantém a rolagem de cada lista no lugar ao redesenhar
        const rolagens = [...detailComplementosLista.querySelectorAll(".detail-checklist")].map((l) => l.scrollTop);
        const rolagemPrincipal = detailComplementosLista.scrollTop;
        renderDetailComplementos();
        detailComplementosLista.scrollTop = rolagemPrincipal;
        detailComplementosLista.querySelectorAll(".detail-checklist").forEach((l, i) => { l.scrollTop = rolagens[i] || 0; });
        atualizarPrecoDetalhe();
    });

    const alternarAdicional = (input) => {
        const nome = input.dataset.adicional;
        const copoIdx = Number(input.dataset.copo) || 0;
        const item = (detailProdutoAtual.adicionaisPagos || []).find((a) => a.nome === nome);
        if (!item) return;
        const sel = detailAdicionaisPorCopo[copoIdx] || [];
        detailAdicionaisPorCopo[copoIdx] = input.checked
            ? (sel.some((a) => a.nome === nome) ? sel : [...sel, item])
            : sel.filter((a) => a.nome !== nome);
    };

    detailAdicionaisLista.addEventListener("change", (e) => {
        const input = e.target.closest("input[data-adicional]");
        if (!input) return;
        alternarAdicional(input);
        renderDetailAdicionais();
        atualizarPrecoDetalhe();
    });

    detailComprarBtn.addEventListener("click", () => {
        if (!detailProdutoAtual || detailComprarBtn.disabled) return;
        if (!detailSizeGroup.hidden && !detailSizeSelect.value) {
            alert("Escolha o tamanho antes de adicionar ao carrinho.");
            detailSizeSelect.focus();
            return;
        }
        if (!detailInclusoGroup.hidden && !detailInclusoSelect.value) {
            alert(`Escolha "${detailInclusoLabel.textContent}" antes de adicionar ao carrinho.`);
            detailInclusoSelect.focus();
            return;
        }
        // Todo açaí precisa ter alguma coisa: complemento, adicional (ex.: só morango) ou "Só açaí puro".
        // Só vira açaí puro (com acréscimo) quando o cliente marca essa opção.
        if (temEscolhaComplementos(detailProdutoAtual)) {
            const vazio = detailComplementosPorCopo.findIndex((sel, i) =>
                !sel.length && !detailPuroPorCopo[i] && !(detailAdicionaisPorCopo[i] || []).length);
            if (vazio >= 0) {
                const copos = coposDoProduto(detailProdutoAtual);
                const tc = tamanhosDosCopos(detailTamanhoAtual()?.nome || "", copos);
                const qual = copos > 1 ? `do ${vazio + 1}º açaí${tc[vazio] ? ` (${tc[vazio]})` : ""}` : "do seu açaí";
                alert(`Escolha um complemento ou adicional ${qual}, ou marque "Só açaí puro, sem complementos"${precoAcaiPuro(detailProdutoAtual) ? ` (+ ${formatarMoeda(precoAcaiPuro(detailProdutoAtual))})` : ""}.`);
                const alvo = detailComplementosLista.querySelector(`[data-copo-bloco="${vazio}"]`) || detailComplementosGroup;
                alvo.scrollIntoView({ behavior: "smooth", block: "center" });
                alvo.classList.add("pedir-atencao");
                setTimeout(() => alvo.classList.remove("pedir-atencao"), 1600);
                return;
            }
        }
        const puros = temEscolhaComplementos(detailProdutoAtual) ? detailPuroPorCopo.map(Boolean) : null;
        let qtdEditada = 0;
        if (editandoChave) {
            const antigo = carrinho.find((i) => i._chave === editandoChave);
            qtdEditada = antigo ? antigo.quantidade : 0;
            carrinho = carrinho.filter((i) => i._chave !== editandoChave);
        }
        const novoItem = adicionarAoCarrinho(detailProdutoAtual.id, null, {
            semSugestao: !!editandoChave,
            acaiPuroPorCopo: puros && puros.some(Boolean) ? puros : null,
            precoPuro: precoAcaiPuro(detailProdutoAtual),
            tamanho: detailSizeGroup.hidden ? null : detailTamanhoAtual().nome,
            opcaoInclusa: detailInclusoGroup.hidden ? null : detailInclusoSelect.value,
            complementos: detailComplementosPorCopo.flat(),
            complementosPorCopo: coposDoProduto(detailProdutoAtual) > 1 ? detailComplementosPorCopo.map((sel) => [...sel]) : null,
            complementosExtras: qtdComplementosExtras(),
            adicionais: adicionaisSelecionadosTodos(),
            adicionaisPorCopo: coposDoProduto(detailProdutoAtual) > 1 ? detailAdicionaisPorCopo.map((sel) => [...sel]) : null,
            preco: detailPrecoUnitario(),
            precoBase: Number(detailTamanhoAtual()?.preco) || 0,
            nomeTamanhoBase: detailTamanhoAtual()?.nome || "",
            limiteGratis: limiteGratisPorCopo(),
            precoExtra: precoComplementoExtra(detailProdutoAtual),
        });
        if (novoItem && qtdEditada > 1) { novoItem.quantidade += qtdEditada - 1; atualizarCarrinho(); }
        fecharDetalhe();
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && detailModal.classList.contains("show")) fecharDetalhe();
        if (detailModal.classList.contains("show") && detailFotos.length > 1) {
            if (e.key === "ArrowLeft") moverCarrossel(-1);
            if (e.key === "ArrowRight") moverCarrossel(1);
        }
    });

    const animacaoVoarParaCarrinho = (productCard) => {
        const productImg = productCard.querySelector(".product-img"),
            imgRect = productImg.getBoundingClientRect(),
            cartRect = cartIcon.getBoundingClientRect(),
            flyingImg = document.createElement("img");
        flyingImg.src = productImg.src;
        flyingImg.classList.add("product-image-fly");
        flyingImg.style.left = `${imgRect.left}px`;
        flyingImg.style.top = `${imgRect.top}px`;
        flyingImg.style.width = `${imgRect.width}px`;
        flyingImg.style.height = `${imgRect.height}px`;
        document.body.appendChild(flyingImg);
        requestAnimationFrame(() => {
            flyingImg.style.left = `${cartRect.left + cartRect.width / 2}px`;
            flyingImg.style.top = `${cartRect.top + cartRect.height / 2}px`;
            flyingImg.style.width = "0px";
            flyingImg.style.height = "0px";
            flyingImg.style.opacity = "0";
        });
        flyingImg.addEventListener("transitionend", () => flyingImg.remove());
    };

    // Ponto único pra trocar de categoria — chamado pelos ladrilhos de categoria
    // e pelo botão "voltar às categorias".
    // Promoções com data de término ("promoAte": "AAAA-MM-DD") saem da loja sozinhas
    // depois desse dia — sem precisar lembrar de desativar no admin.
    const promoVencida = (p) => {
        if (!p.promoAte) return false;
        const fim = new Date(`${p.promoAte}T23:59:59`);
        return !Number.isNaN(fim.getTime()) && fim < new Date();
    };
    produtos = produtos.filter((p) => !promoVencida(p));

    // --- SELO DO PRODUTO: Promoção / Novidade / Mais pedido ---
    // "selo" escolhido no admin. Produtos antigos só com "destaque" contam como Promoção.
    // Novidade com data ("seloAte") vira produto normal depois desse dia.
    const SELOS = {
        promocao:   { nome: "Promoção",    icone: "fa-tag" },
        novidade:   { nome: "Novidade",    icone: "fa-wand-magic-sparkles" },
        maisPedido: { nome: "Mais pedido", icone: "fa-fire" },
        kids:       { nome: "Kids",        icone: "fa-child-reaching" },
    };
    const seloDe = (p) => {
        const s = p.selo !== undefined && p.selo !== null ? p.selo : (p.destaque ? "promocao" : "");
        if (!SELOS[s]) return "";
        if (s === "novidade" && p.seloAte) {
            const fim = new Date(`${p.seloAte}T23:59:59`);
            if (!Number.isNaN(fim.getTime()) && fim < new Date()) return "";
        }
        return s;
    };
    const naVitrine = (p) => ["promocao", "novidade"].includes(seloDe(p));
    // Ordem dos destaques escolhida no admin (vale para o carrossel e para as listas de produtos)
    const ordemDest = (p) => (naVitrine(p) && p.ordemDestaque !== undefined && p.ordemDestaque !== null && p.ordemDestaque !== "" && Number.isFinite(Number(p.ordemDestaque)) ? Number(p.ordemDestaque) : 9999);
    const seloHtml = (p, classe) => {
        const s = seloDe(p);
        return s ? `<span class="${classe} selo-${s}"><i class="fa-solid ${SELOS[s].icone}" aria-hidden="true"></i> ${SELOS[s].nome}</span>` : "";
    };

    // --- CARROSSEL DE PROMOÇÕES (logo abaixo do topo) ---
    // Mostra os produtos marcados como "destaque" usando a arte da promoção
    // (campo "banner" ou a primeira foto da galeria). Clicar abre o produto.
    const promoSection = document.getElementById("promocoes"),
        promoTrack = document.getElementById("promo-track"),
        promoDots = document.getElementById("promo-dots");
    const renderPromocoes = () => {
        // Ordem escolhida pela Bru no admin (Produtos → Ordem dos destaques);
        // sem escolha, promoções (têm prazo) antes das novidades
        const promos = produtos.filter(naVitrine).sort((a, b) => ordemDest(a) - ordemDest(b) || (seloDe(a) === "promocao" ? 0 : 1) - (seloDe(b) === "promocao" ? 0 : 1));
        const temPromo = promos.some((p) => seloDe(p) === "promocao"), temNovo = promos.some((p) => seloDe(p) === "novidade");
        const kicker = document.getElementById("promo-kicker");
        if (kicker) kicker.innerHTML = temPromo && temNovo
            ? `<i class="fa-solid fa-star" aria-hidden="true"></i> Novidades e promoções`
            : temNovo ? `<i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i> Acabou de chegar`
            : `<i class="fa-solid fa-fire" aria-hidden="true"></i> Só por tempo limitado`;
        if (!promoSection || !promos.length) {
            if (promoSection) promoSection.hidden = true;
            return;
        }
        promoTrack.innerHTML = promos
            .map((p) => {
                const arte = p.banner || (Array.isArray(p.galeria) && p.galeria[0]) || p.imagem;
                return `
                <button class="promo-card" type="button" data-id="${p.id}" aria-label="Ver ${SELOS[seloDe(p)].nome.toLowerCase()}: ${p.nome}">
                    ${seloHtml(p, "promo-card-selo")}
                    <img class="promo-card-arte" src="${arte}" alt="${p.nome}" loading="lazy">
                    <span class="promo-card-rodape">
                        <span class="promo-card-nome">${p.nome}</span>
                        <span class="promo-card-cta">${formatarMoeda(Math.min(...tamanhosDoProduto(p).map((t) => Number(t.preco) || 0)))} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
                    </span>
                </button>`;
            })
            .join("");
        promoDots.innerHTML = promos.length > 1
            ? promos.map((_, i) => `<button class="promo-dot${i === 0 ? " active" : ""}" type="button" data-idx="${i}" aria-label="Destaque ${i + 1}"></button>`).join("")
            : "";
        promoSection.hidden = false;
    };
    const promoIndiceAtual = () => {
        const cards = [...promoTrack.children];
        const centro = promoTrack.scrollLeft + promoTrack.clientWidth / 2;
        let melhor = 0, dist = Infinity;
        cards.forEach((c, i) => {
            const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - centro);
            if (d < dist) { dist = d; melhor = i; }
        });
        return melhor;
    };
    const irParaPromo = (i) => {
        const card = promoTrack.children[i];
        if (!card) return;
        promoTrack.scrollTo({ left: card.offsetLeft - (promoTrack.clientWidth - card.offsetWidth) / 2, behavior: "smooth" });
    };
    if (promoTrack) {
        promoTrack.addEventListener("scroll", () => {
            const i = promoIndiceAtual();
            promoDots.querySelectorAll(".promo-dot").forEach((d, j) => d.classList.toggle("active", j === i));
        }, { passive: true });
        promoDots.addEventListener("click", (e) => {
            const dot = e.target.closest(".promo-dot");
            if (dot) irParaPromo(Number(dot.dataset.idx));
        });
        document.getElementById("promo-prev")?.addEventListener("click", () => irParaPromo(Math.max(0, promoIndiceAtual() - 1)));
        document.getElementById("promo-next")?.addEventListener("click", () => irParaPromo(Math.min(promoTrack.children.length - 1, promoIndiceAtual() + 1)));
        // Passa sozinho a cada 5s; para quando o cliente mexe no carrossel
        let promoAuto = setInterval(() => {
            const total = promoTrack.children.length;
            if (total > 1 && promoTrack.scrollWidth > promoTrack.clientWidth + 4) irParaPromo((promoIndiceAtual() + 1) % total);
        }, 5000);
        ["pointerdown", "touchstart", "wheel"].forEach((ev) =>
            promoTrack.addEventListener(ev, () => clearInterval(promoAuto), { passive: true, once: true }));
    }

    const selecionarCategoria = (categoriaId) => {
        categoriaAtiva = categoriaId === "all" ? null : categoriaId;
        filtrarEMostrarProdutos();
    };

    // Barra de filtros (chips) acima dos produtos: "Todos" + uma por categoria que tenha produto.
    const renderFiltros = () => {
        const heading = document.getElementById("products-heading");
        const comProduto = categorias.filter((c) => produtos.some((p) => p.categoria === c.id));
        // Filtros automáticos por selo — só aparecem quando há produto com aquele selo
        const virtuais = [
            { id: "__promocao", nome: "Promoções", icone: "fa-tag" },
            { id: "__novidade", nome: "Novidades", icone: "fa-wand-magic-sparkles" },
            { id: "__kids", nome: "Kids", icone: "fa-child-reaching" },
        ].filter((v) => produtos.some((p) => seloDe(p) === v.id.slice(2)));
        const chip = (id, nome, icone) => `
            <button class="category-chip${(categoriaAtiva || "all") === id ? " active" : ""}" type="button" data-category="${id}">
                ${icone ? `<i class="fa-solid ${icone}" aria-hidden="true"></i>` : ""}${nome}
            </button>`;
        // Guarda onde a barra estava rolada (ela é redesenhada a cada clique)
        const rolagemAntes = heading.querySelector(".category-chips")?.scrollLeft || 0;
        heading.innerHTML = `<div class="category-chips" role="tablist" aria-label="Filtrar por categoria">
            ${chip("all", "Todos", "fa-border-all")}
            ${virtuais.map((v) => chip(v.id, v.nome, v.icone)).join("")}
            ${comProduto.filter((c) => !(virtuais.length && ["promocoes", "novidades"].includes(c.id))).map((c) => chip(c.id, c.nome, c.icone)).join("")}
        </div>`;
        heading.hidden = false;
        // Filtro escolhido fica visível e centralizado (no celular a barra não volta pro começo
        // nem deixa o nome cortado pela metade)
        const barra = heading.querySelector(".category-chips");
        const ativo = barra && barra.querySelector(".category-chip.active");
        if (barra) {
            barra.scrollLeft = rolagemAntes;
            if (ativo) {
                const alvo = ativo.offsetLeft - barra.offsetLeft - (barra.clientWidth - ativo.offsetWidth) / 2;
                requestAnimationFrame(() => barra.scrollTo({ left: Math.max(0, alvo), behavior: "smooth" }));
            }
        }
    };

    // Capas das categorias (fotos grandes): o cliente toca na foto e vê só aquela categoria
    const renderCapas = () => {
        const box = document.getElementById("categorias-capas");
        if (!box) return;
        const capaDe = (c) => c.foto || c.capa || "";
        const comCapa = categorias.filter((c) => capaDe(c) && produtos.some((p) => p.categoria === c.id));
        if (!comCapa.length) { box.hidden = true; return; }
        box.innerHTML = `<h2 class="capas-titulo">O que vai ser hoje?</h2>
            <div class="capas-lista">${comCapa.map((c) => `
                <button type="button" class="category-tile category-tile--foto${categoriaAtiva === c.id ? " capa-ativa" : ""}" data-capa="${c.id}">
                    <img class="category-tile-photo" src="${capaDe(c)}" alt="" loading="lazy">
                    <span class="category-tile-name">${c.nome}</span>
                </button>`).join("")}</div>`;
        box.hidden = false;
    };
    document.getElementById("categorias-capas")?.addEventListener("click", (e) => {
        const t = e.target.closest("[data-capa]");
        if (!t) return;
        selecionarCategoria(categoriaAtiva === t.dataset.capa ? "all" : t.dataset.capa);
        document.getElementById("products-heading")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    const cardDoProduto = (p) => {
        const tagEncomenda =
            p.disponibilidade === "encomenda"
                ? `<span class="product-tag tag-encomenda">Sob encomenda${p.prazoDias ? ` · ${p.prazoDias} dias` : ""}</span>`
                : "";
        const esgotado =
            p.estoque !== undefined &&
            p.estoque !== null &&
            Number(p.estoque) <= 0;
        const tagEsgotado = esgotado
            ? `<span class="product-tag tag-esgotado">Esgotado</span>`
            : "";
        const badgeDestaque = seloHtml(p, "product-badge-destaque");
        // Preço: produto com um único tamanho mostra o valor fixo; com vários
        // tamanhos mostra "A partir de" com o menor preço cadastrado.
        const tamanhos = tamanhosDoProduto(p);
        const precos = tamanhos.map((t) => Number(t.preco) || 0);
        const precoTexto = tamanhos.length > 1
            ? `A partir de ${formatarMoeda(Math.min(...precos))}`
            : formatarMoeda(precos[0]);
        // Produto com qualquer tipo de personalização sempre abre os detalhes antes de ir
        // pro carrinho — só produtos 100% simples adicionam direto.
        const precisaDetalhe = tamanhos.length > 1
            || (p.opcaoInclusa && Array.isArray(p.opcaoInclusa.opcoes) && p.opcaoInclusa.opcoes.length)
            || (Array.isArray(p.complementosLista) && p.complementosLista.length && tamanhos.some(t => Number(t.complementosGratis) > 0))
            || (Array.isArray(p.adicionaisPagos) && p.adicionaisPagos.length);
        return `
            <div class="product-card${esgotado ? " produto-esgotado" : ""}${seloDe(p) === "kids" ? " product-card--kids" : ""}" data-id="${p.id}" data-precisa-detalhe="${precisaDetalhe ? "1" : ""}">
                ${badgeDestaque}
                <img class="product-img" src="${p.imagem}" alt="${p.nome}" loading="lazy">
                <div class="product-info">
                    <h3 class="product-name">${p.nome}</h3>
                    <p class="product-description">${p.descricao || ""}</p>
                    ${esgotado ? tagEsgotado : tagEncomenda}
                    <p class="product-price">${precoTexto}</p>
                    <button class="product-button"${esgotado ? " disabled" : ""}>${esgotado ? "Esgotado" : (precisaDetalhe ? "Escolher" : "Adicionar")}</button>
                </div>
            </div>
        `;
    };

    // Função para filtrar e mostrar produtos.
    // Sem filtro: todos os produtos já na primeira tela, agrupados por categoria.
    // Com categoria ou busca: só os que batem, numa grade única.
    // No celular os produtos ficam em lista, um por linha (ver style.css), então não sobra buraco
    const cardsSemBuraco = (lista) => lista.map(cardDoProduto).join("");

    const filtrarEMostrarProdutos = () => {
        renderFiltros();
        renderCapas();
        const container = document.querySelector(".products-container");
        const buscando = termoBusca.trim() !== "";

        let produtosFiltrados = produtos;
        if (categoriaAtiva && categoriaAtiva.startsWith("__")) {
            produtosFiltrados = produtosFiltrados.filter((produto) => seloDe(produto) === categoriaAtiva.slice(2));
        } else if (categoriaAtiva) {
            produtosFiltrados = produtosFiltrados.filter((produto) => produto.categoria === categoriaAtiva);
        }
        if (buscando) {
            const termo = termoBusca.toLowerCase();
            produtosFiltrados = produtosFiltrados.filter(
                (produto) =>
                    produto.nome.toLowerCase().includes(termo) ||
                    (produto.descricao || "").toLowerCase().includes(termo),
            );
        }
        // Produtos com selo aparecem primeiro; entre as promoções/novidades vale a
        // mesma "Ordem dos destaques" do carrossel (o resto mantém a ordem de sempre)
        produtosFiltrados = [...produtosFiltrados].sort(
            (a, b) => (seloDe(b) ? 1 : 0) - (seloDe(a) ? 1 : 0) || ordemDest(a) - ordemDest(b),
        );
        // "Mostrar ao lado de" (ex.: Açaí Kids logo depois do Açaí no Copo).
        // Produto com selo Kids sem posição marcada vai ao lado do Açaí no Copo.
        const copoId = (produtos.find((x) => /a[çc]a[ií] no copo/i.test(x.nome || "")) || {}).id;
        const aposDe = (p) => p.aposProduto || (seloDe(p) === "kids" && copoId ? copoId : null);
        produtosFiltrados.filter((p) => aposDe(p)).forEach((p) => {
            const alvo = aposDe(p);
            if (String(alvo) === String(p.id) || !produtosFiltrados.some((x) => String(x.id) === String(alvo))) return;
            produtosFiltrados = produtosFiltrados.filter((x) => x !== p);
            produtosFiltrados.splice(produtosFiltrados.findIndex((x) => String(x.id) === String(alvo)) + 1, 0, p);
        });

        // Na tela inicial (agrupada), quem fica "ao lado de" outro produto aparece na categoria dele
        const catDe = (p) => {
            const alvo = aposDe(p);
            const irmao = alvo ? produtos.find((x) => String(x.id) === String(alvo)) : null;
            return irmao ? irmao.categoria : p.categoria;
        };

        if (produtosFiltrados.length === 0 && _falhouCarregar && !produtos.length) {
            // Nunca mostrar "nenhum produto" quando o problema é a conexão
            container.innerHTML = `
                <div class="cardapio-sem-conexao" style="grid-column: 1 / -1; text-align: center; padding: 3rem 1.5rem; color: #666;">
                    <i class="fa-solid fa-wifi" style="font-size: 2.6rem; margin-bottom: 1rem; color: var(--primary-color);"></i>
                    <p style="font-size: 1.15rem; font-weight: 700; color: #333;">Não conseguimos carregar o cardápio agora</p>
                    <p style="margin: .4rem 0 1.2rem;">Confira a sua internet e tente de novo.</p>
                    <button type="button" onclick="location.reload()" style="padding: .8rem 1.6rem; border: none; border-radius: 999px; background: var(--primary-color); color: #fff; font-weight: 700; font-size: 1rem; cursor: pointer;">Tentar de novo</button>
                </div>`;
            return;
        }
        if (produtosFiltrados.length === 0) {
            container.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: #999;">
                    <i class="fa-solid fa-box-open" style="font-size: 3rem; margin-bottom: 1rem;"></i>
                    <p style="font-size: 1.2rem; font-weight: 600;">Nenhum produto encontrado</p>
                </div>`;
            return;
        }

        if (!categoriaAtiva && !buscando) {
            const grupos = categorias
                .map((c) => ({ c, itens: produtosFiltrados.filter((p) => catDe(p) === c.id) }))
                .filter((g) => g.itens.length);
            const semCategoria = produtosFiltrados.filter((p) => !categorias.some((c) => c.id === catDe(p)));
            if (semCategoria.length) grupos.push({ c: { nome: "Outros" }, itens: semCategoria });
            container.innerHTML = grupos
                .map((g) => `<h3 class="products-group-title">${g.c.nome}</h3>${cardsSemBuraco(g.itens)}`)
                .join("");
            return;
        }

        container.innerHTML =
            (buscando ? `<h3 class="products-group-title">Resultado da busca</h3>` : "") +
            cardsSemBuraco(produtosFiltrados);
    };

    // Produtos personalizados (tamanho/opção/complementos/adicionais) geram uma "chave"
    // própria no carrinho pra cada combinação diferente, assim dá pra ter o mesmo produto
    // configurado de jeitos diferentes como itens separados. O controle de estoque continua
    // somando as quantidades de TODAS as combinações do mesmo produto, já que o estoque é
    // cadastrado por produto, não por combinação.
    const adicionarAoCarrinho = (produtoId, productCard, opcoes) => {
        const produto = produtos.find((p) => p.id === produtoId);
        if (!produto) return;
        opcoes = opcoes || {};
        const tamanho = opcoes.tamanho || null;
        const opcaoInclusa = opcoes.opcaoInclusa || null;
        const complementos = Array.isArray(opcoes.complementos) ? opcoes.complementos : [];
        const adicionais = Array.isArray(opcoes.adicionais) ? opcoes.adicionais : [];
        const complementosPorCopo = Array.isArray(opcoes.complementosPorCopo) ? opcoes.complementosPorCopo : null;
        const adicionaisPorCopo = Array.isArray(opcoes.adicionaisPorCopo) ? opcoes.adicionaisPorCopo : null;
        const complementosExtras = Number(opcoes.complementosExtras) || 0;
        const precoBase = opcoes.precoBase !== undefined ? Number(opcoes.precoBase) : null;
        const nomeTamanhoBase = opcoes.nomeTamanhoBase || "";
        const limiteGratis = Number(opcoes.limiteGratis) || 0;
        const precoExtra = Number(opcoes.precoExtra) || 0;
        const acaiPuroPorCopo = Array.isArray(opcoes.acaiPuroPorCopo) ? opcoes.acaiPuroPorCopo : null;
        const precoPuro = Number(opcoes.precoPuro) || 0;
        const preco = opcoes.preco !== undefined ? opcoes.preco : (tamanhosDoProduto(produto)[0]?.preco || Number(produto.preco) || 0);

        const chave = [
            produtoId,
            tamanho || "",
            opcaoInclusa || "",
            complementosPorCopo
                ? complementosPorCopo.map((sel) => [...sel].sort().join(",")).join("|")
                : [...complementos].sort().join(","),
            adicionaisPorCopo
                ? adicionaisPorCopo.map((sel) => sel.map((a) => a.nome).sort().join(",")).join("|")
                : adicionais.map((a) => a.nome).sort().join(","),
            acaiPuroPorCopo ? acaiPuroPorCopo.map((x) => (x ? 1 : 0)).join("") : "",
        ].join("__");

        const qtdAtualTotal = carrinho
            .filter((item) => item.id === produtoId)
            .reduce((acc, item) => acc + item.quantidade, 0);
        if (
            produto.estoque !== undefined &&
            produto.estoque !== null &&
            qtdAtualTotal + 1 > Number(produto.estoque)
        ) {
            alert(
                `Ops! Só temos ${produto.estoque} unidade(s) de "${produto.nome}" disponível(is) no momento.`,
            );
            return;
        }

        if (productCard) animacaoVoarParaCarrinho(productCard);
        const itemNoCarrinho = carrinho.find((item) => item._chave === chave);
        let itemNovo = null;
        if (itemNoCarrinho) itemNoCarrinho.quantidade++;
        else carrinho.push(itemNovo = {
            ...produto,
            preco,
            quantidade: 1,
            tamanhoSelecionado: tamanho,
            opcaoInclusaSelecionada: opcaoInclusa,
            rotuloComplementos: produto.rotuloComplementos || "",
            complementosSelecionados: complementos,
            complementosPorCopo,
            complementosExtras,
            precoBase,
            nomeTamanhoBase,
            limiteGratis,
            precoExtra,
            acaiPuroPorCopo,
            precoPuro,
            adicionaisSelecionados: adicionais,
            adicionaisPorCopo,
            _chave: chave,
        });
        atualizarCarrinho();
        if (!opcoes.semSugestao) mostrarSugestao(produto);
        return itemNoCarrinho || itemNovo;
    };

    // --- "COMBINA COM": depois de adicionar, sugere um produto que a dona escolheu no admin ---
    const sugestaoEl = document.getElementById("sugestao");
    let sugestaoTimer = null;
    const esgotadoP = (p) => p.estoque !== undefined && p.estoque !== null && Number(p.estoque) <= 0;
    const fecharSugestao = () => { if (sugestaoEl) sugestaoEl.classList.remove("show"); clearTimeout(sugestaoTimer); };
    const mostrarSugestao = (produto) => {
        if (!sugestaoEl || !Array.isArray(produto.combinaCom)) return;
        const sug = produto.combinaCom
            .map((id) => produtos.find((p) => p.id === Number(id)))
            .find((p) => p && p.id !== produto.id && !esgotadoP(p) && !carrinho.some((i) => i.id === p.id));
        if (!sug) return;
        const preco = Math.min(...tamanhosDoProduto(sug).map((t) => Number(t.preco) || 0));
        sugestaoEl.innerHTML = `
            <img src="${sug.imagem}" alt="">
            <div class="sugestao-texto"><small>Combina com o seu pedido</small><strong>${sug.nome}</strong><span>${formatarMoeda(preco)}</span></div>
            <button type="button" class="sugestao-add" data-id="${sug.id}"><i class="fa-solid fa-plus" aria-hidden="true"></i> Levar</button>
            <button type="button" class="sugestao-fechar" aria-label="Fechar sugestão">&times;</button>`;
        sugestaoEl.classList.add("show");
        clearTimeout(sugestaoTimer);
        sugestaoTimer = setTimeout(fecharSugestao, 9000);
    };
    if (sugestaoEl) sugestaoEl.addEventListener("click", (e) => {
        if (e.target.closest(".sugestao-fechar")) return fecharSugestao();
        const bt = e.target.closest(".sugestao-add");
        if (!bt) return;
        const id = Number(bt.dataset.id);
        const card = document.querySelector(`.product-card[data-id="${id}"]`);
        fecharSugestao();
        if (card && !card.dataset.precisaDetalhe) adicionarAoCarrinho(id, null, {});
        else abrirDetalhe(id);
    });

    // Monta a lista de personalização de um item do carrinho (tamanho, opção inclusa,
    // complementos grátis e adicionais pagos) pra reaproveitar no carrinho, no resumo e
    // na mensagem do WhatsApp.
    const detalhesDoItem = (item) => {
        const partes = [];
        if (item.tamanhoSelecionado) partes.push(item.tamanhoSelecionado);
        if (item.opcaoInclusaSelecionada) partes.push(item.opcaoInclusaSelecionada);
        if (item.complementosPorCopo?.length > 1) {
            const tamCopos = tamanhosDosCopos(item.tamanhoSelecionado, item.complementosPorCopo.length);
            item.complementosPorCopo.forEach((sel, i) => {
                const adic = (item.adicionaisPorCopo?.[i] || []).map((a) => `+ ${a.nome}`);
                const puro = item.acaiPuroPorCopo?.[i];
                partes.push(`${i + 1}º açaí${tamCopos[i] ? ` (${tamCopos[i]})` : ""}: ${puro ? `AÇAÍ PURO (sem complementos)${adic.length ? ` (${adic.join(", ")})` : ""}` : sel.length ? `${sel.join(", ")}${adic.length ? ` (${adic.join(", ")})` : ""}` : adic.length ? `só adicional: ${adic.join(", ")}` : "sem complementos"}`);
            });
        } else if (item.acaiPuroPorCopo?.[0]) {
            partes.push("AÇAÍ PURO (sem complementos)");
        } else if (item.complementosSelecionados?.length) {
            partes.push(`${item.rotuloComplementos || "Complementos"}: ${item.complementosSelecionados.join(", ")}`);
        }
        if (item.complementosExtras) partes.push(`${item.complementosExtras} complemento${item.complementosExtras > 1 ? "s" : ""} extra${item.complementosExtras > 1 ? "s" : ""}`);
        if (!item.adicionaisPorCopo && item.adicionaisSelecionados?.length) partes.push(`Adicionais: ${item.adicionaisSelecionados.map(a => a.nome).join(", ")}`);
        return partes;
    };

    const alterarQuantidade = (chave, acao) => {
        const item = carrinho.find((i) => i._chave === chave);
        if (!item) return;
        if (acao === "aumentar") {
            const produto = produtos.find((p) => p.id === item.id);
            const qtdAtualTotal = carrinho
                .filter((i) => i.id === item.id)
                .reduce((acc, i) => acc + i.quantidade, 0);
            if (
                produto &&
                produto.estoque !== undefined &&
                produto.estoque !== null &&
                qtdAtualTotal + 1 > Number(produto.estoque)
            ) {
                alert(
                    `Ops! Só temos ${produto.estoque} unidade(s) de "${produto.nome}" disponível(is) no momento.`,
                );
                return;
            }
            item.quantidade++;
        } else if (acao === "diminuir") {
            item.quantidade--;
            if (item.quantidade <= 0)
                carrinho = carrinho.filter((i) => i._chave !== chave);
        }
        atualizarCarrinho();
    };

    // Item que tem escolhas (tamanho, sabor, complementos, adicionais) pode ser editado no carrinho
    const produtoPersonalizavel = (id) => !!document.querySelector(`.product-card[data-id="${id}"][data-precisa-detalhe="1"]`)
        || (() => { const p = produtos.find((x) => x.id === id); return !!p && (tamanhosDoProduto(p).length > 1 || !!p.opcaoInclusa?.opcoes?.length
            || !!p.complementosLista?.length || !!p.adicionaisPagos?.length); })();

    const atualizarCarrinho = () => {
        // Entrega grátis por valor depende do total dos itens: atualiza o aviso a cada mudança
        try { atualizarAvisoEntrega(); } catch (e) { /* ainda não montado */ }
        if (carrinho.length === 0) {
            cartBody.innerHTML = `<div class="cart-empty"><i class="fa-solid fa-box-open"></i><p>Seu carrinho está vazio.</p></div>`;
        } else {
            cartBody.innerHTML = carrinho
                .map(
                    (item) =>
                        `<div class="cart-item" data-key="${item._chave}">
                            <img src="${item.imagem}" alt="${item.nome}" class="cart-item-img">
                            <div class="cart-item-info">
                                <p class="cart-item-codigo">Código: ${codigoDoProduto(item)}</p>
                                <h4 class="cart-item-name">${item.nome}</h4>
                                ${detalhesDoItem(item).map(d => `<p class="cart-item-desc">${d}</p>`).join("")}
                                <p class="cart-item-price">${formatarMoeda(item.preco)}${item.quantidade > 1 ? ` <span class="cart-item-price-total">(${item.quantidade}x = ${formatarMoeda(item.preco * item.quantidade)})</span>` : ""}</p>
                                <div class="cart-item-controls">
                                    <button class="quantity-btn" data-action="diminuir">-</button>
                                    <span class="quantity">${item.quantidade}</span>
                                    <button class="quantity-btn" data-action="aumentar">+</button>
                                    ${produtoPersonalizavel(item.id) ? `<button type="button" class="cart-item-editar"><i class="fa-solid fa-pen" aria-hidden="true"></i> Editar</button>` : ""}
                                </div>
                            </div>
                            <button class="remove-item-btn">&times;</button>
                        </div>`,
                )
                .join("");
        }
        const qtdTotalItens = carrinho.reduce((acc, item) => acc + item.quantidade, 0);
        cartItemsCountElem.textContent = `${qtdTotalItens} ${qtdTotalItens === 1 ? "item" : "itens"}`;
        const subtotal = carrinho.reduce(
            (acc, item) => acc + item.preco * item.quantidade,
            0,
        );

        if (
            appliedCoupon &&
            appliedCoupon.valorMinimo &&
            subtotal < appliedCoupon.valorMinimo
        ) {
            appliedCoupon = null;
            couponFeedback.textContent =
                "Cupom removido: o pedido não atinge mais o valor mínimo exigido.";
            couponFeedback.classList.remove("success");
            couponFeedback.classList.add("error");
        }

        const discountAmount = calcularDesconto(subtotal);
        const taxaEntrega = carrinho.length ? taxaEntregaAtual() : 0;
        const total = subtotal - discountAmount + taxaEntrega;
        subtotalElem.textContent = formatarMoeda(subtotal);
        const linhaTaxa = document.querySelector(".delivery-fee-line");
        if (linhaTaxa) {
            const mostrar = tipoEntrega === "delivery" && textoTaxaEntrega();
            linhaTaxa.style.display = mostrar ? "flex" : "none";
            document.getElementById("cart-delivery-fee").textContent = textoTaxaEntrega();
        }
        if (discountAmount > 0) {
            cartDiscountElem.textContent = `- ${formatarMoeda(discountAmount)}`;
            discountLineElem.style.display = "flex";
        } else {
            discountLineElem.style.display = "none";
        }
        totalElem.textContent = formatarMoeda(total);
        cartBadge.textContent = qtdTotalItens;
        cartIconTotalElem.textContent = formatarMoeda(total);
        cartStep1TotalElem.textContent = formatarMoeda(total);
        cartNavAvancarTotalElem.textContent = `(${formatarMoeda(total)})`;
        finishOrderTotalElem.textContent = `— ${formatarMoeda(total)}`;
        cartNavAvancar.disabled = carrinho.length === 0 && etapaAtual === 1;
        finishOrderBtn.disabled = carrinho.length === 0;

        if (carrinho.length > 0 && window.innerWidth <= 768) {
            bannerTotalElem.textContent = formatarMoeda(total);
            viewCartBanner.classList.add("show");
        } else {
            viewCartBanner.classList.remove("show");
        }
    };

    const calcularDesconto = (subtotal) => {
        if (!appliedCoupon) return 0;
        if (appliedCoupon.tipo === "fixo")
            return Math.min(appliedCoupon.valor, subtotal);
        return subtotal * (appliedCoupon.valor / 100);
    };

    const applyCoupon = () => {
        const code = couponInput.value.trim().toUpperCase();
        const subtotal = carrinho.reduce(
            (acc, item) => acc + item.preco * item.quantidade,
            0,
        );
        const foundCoupon = coupons.find((c) => c.codigo === code);
        couponFeedback.classList.remove("success", "error");

        if (!foundCoupon) {
            appliedCoupon = null;
            couponFeedback.textContent = "Cupom inválido.";
            couponFeedback.classList.add("error");
        } else if (foundCoupon.ativo === false) {
            appliedCoupon = null;
            couponFeedback.textContent = "Este cupom não está mais disponível.";
            couponFeedback.classList.add("error");
        } else if (
            foundCoupon.validade &&
            new Date(`${foundCoupon.validade}T23:59:59`) < new Date()
        ) {
            appliedCoupon = null;
            couponFeedback.textContent = "Este cupom expirou.";
            couponFeedback.classList.add("error");
        } else if (
            foundCoupon.valorMinimo &&
            subtotal < foundCoupon.valorMinimo
        ) {
            appliedCoupon = null;
            couponFeedback.textContent = `Pedido mínimo de ${formatarMoeda(
                foundCoupon.valorMinimo,
            )} para usar este cupom.`;
            couponFeedback.classList.add("error");
        } else {
            appliedCoupon = foundCoupon;
            couponFeedback.textContent = "Cupom aplicado!";
            couponFeedback.classList.add("success");
        }
        atualizarCarrinho();
    };

    // --- MENSAGEM DO WHATSAPP: CADA ITEM COM SEUS VALORES ---
    // Mostra de onde sai o valor de cada item (preço do tamanho + complementos extras +
    // adicionais), pra loja conferir a conta antes de confirmar o pedido.
    const itemDetalhadoWhatsApp = (item, n) => {
        const linhas = [];
        const titulo = `${item.nome}${item.tamanhoSelecionado ? ` (${item.tamanhoSelecionado})` : ""}`;
        linhas.push(`*${n}) ${item.quantidade}x ${titulo}* [${codigoDoProduto(item)}]`);

        const base = item.precoBase ?? null;
        // Linha do preço base: usa o nome do tamanho mesmo quando o produto tem um só (ex: "2 açaís de 400ml")
        const nomeBase = item.tamanhoSelecionado || !item.nomeTamanhoBase ? titulo : `${item.nome} (${item.nomeTamanhoBase})`;
        if (base !== null) linhas.push(`   • ${nomeBase}: ${formatarMoeda(base)}`);
        if (item.opcaoInclusaSelecionada) linhas.push(`   • ${item.opcaoInclusa?.label || "Opção"}: ${item.opcaoInclusaSelecionada}`);

        // Complementos: os primeiros (até o limite) são grátis; o que passar é extra pago
        const limite = Number(item.limiteGratis) || 0;
        const precoExtra = Number(item.precoExtra) || 0;
        const blocos = item.complementosPorCopo?.length > 1
            ? (() => { const tc = tamanhosDosCopos(item.tamanhoSelecionado, item.complementosPorCopo.length);
                return item.complementosPorCopo.map((sel, i) => ({ rotulo: `${i + 1}º açaí${tc[i] ? ` (${tc[i]})` : ""} — `, sel })); })()
            : (item.complementosSelecionados?.length || item.acaiPuroPorCopo?.[0] ? [{ rotulo: "", sel: item.complementosSelecionados || [] }] : []);
        blocos.forEach(({ rotulo, sel }, copoIdx) => {
            if (item.acaiPuroPorCopo?.[copoIdx]) {
                linhas.push(`   • ${rotulo}${rotulo ? "a" : "A"}çaí PURO, sem complementos: + ${formatarMoeda(Number(item.precoPuro) || 0)}`);
                (item.adicionaisPorCopo?.[copoIdx] || []).forEach((a) => linhas.push(`   • ${rotulo}+ ${a.nome}: ${formatarMoeda(Number(a.preco) || 0)}`));
                return;
            }
            const gratis = limite ? sel.slice(0, limite) : sel;
            const extras = limite ? sel.slice(limite) : [];
            const nomeLista = item.rotuloComplementos || "Complementos";
            const C = rotulo ? nomeLista.toLowerCase() : nomeLista;
            linhas.push(`   • ${rotulo}${C} grátis: ${gratis.length ? gratis.join(", ") : "nenhum"}`);
            if (extras.length) {
                linhas.push(`   • ${rotulo}${C} extras: ${extras.join(", ")} (${extras.length} x ${formatarMoeda(precoExtra)}) = ${formatarMoeda(extras.length * precoExtra)}`);
            }
            // No combo, os adicionais de cada açaí vêm logo abaixo dos complementos dele
            if (item.adicionaisPorCopo) {
                (item.adicionaisPorCopo[copoIdx] || []).forEach((a) => {
                    linhas.push(`   • ${rotulo}+ ${a.nome}: ${formatarMoeda(Number(a.preco) || 0)}`);
                });
            }
        });

        if (!item.adicionaisPorCopo) {
            (item.adicionaisSelecionados || []).forEach((a) => {
                linhas.push(`   • + ${a.nome}: ${formatarMoeda(Number(a.preco) || 0)}`);
            });
        }

        const totalItem = item.preco * item.quantidade;
        linhas.push(item.quantidade > 1
            ? `   *Valor do item: ${formatarMoeda(item.preco)} x ${item.quantidade} = ${formatarMoeda(totalItem)}*`
            : `   *Valor do item: ${formatarMoeda(totalItem)}*`);
        return linhas.join("\n");
    };

    // --- NUMERAÇÃO DIÁRIA DOS PEDIDOS ---
    // Contador no Firestore por dia (contadores/pedidos-AAAA-MM-DD): cada pedido soma 1, e no
    // dia seguinte começa outro documento — então a numeração "zera" sozinha à meia-noite.
    // As regras do Firestore só deixam o site somar exatamente +1 (ver regras.md).
    const hojeEmSaoPaulo = () => {
        const partes = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
            timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit",
        }).formatToParts(new Date()).map((p) => [p.type, p.value]));
        return { iso: `${partes.year}-${partes.month}-${partes.day}`, br: `${partes.day}/${partes.month}` };
    };
    const proximoNumeroDoDia = async () => {
        const ref = db.collection("contadores").doc(`pedidos-${hojeEmSaoPaulo().iso}`);
        const somarUm = () => db.runTransaction(async (t) => {
            const doc = await t.get(ref);
            const proximo = (doc.exists ? Number(doc.data().total) || 0 : 0) + 1;
            t.set(ref, { total: proximo });
            return proximo;
        });
        // Dois pedidos no mesmo instante: o que chegar depois é recusado pela regra (+1 sobre
        // um valor que já mudou). Espera um pouquinho e tenta de novo, pegando o número seguinte.
        const transacao = (async () => {
            for (let tentativa = 1; ; tentativa++) {
                try { return await somarUm(); }
                catch (e) {
                    if (tentativa >= 5 || !["permission-denied", "aborted", "failed-precondition"].includes(e.code)) throw e;
                    await new Promise((r) => setTimeout(r, 150 + Math.random() * 350));
                }
            }
        })();
        // Sem internet boa ou com as regras ainda não publicadas: não trava o pedido,
        // cai no código aleatório de antes depois de alguns segundos.
        const limite = new Promise((_, rej) => setTimeout(() => rej(new Error("tempo esgotado")), 5000));
        return Promise.race([transacao, limite]);
    };

    // --- DADOS DO CLIENTE SALVOS NO CELULAR (localStorage) ---
    // Ficam só no navegador do próprio cliente; nada disso vai para o banco.
    const CHAVE_CLIENTE = "mamonasacai:cliente";
    const lerClienteSalvo = () => {
        try { return JSON.parse(localStorage.getItem(CHAVE_CLIENTE) || "null"); } catch (e) { return null; }
    };
    const salvarCliente = () => {
        try {
            if (!document.getElementById("salvar-dados-checkbox")?.checked) {
                localStorage.removeItem(CHAVE_CLIENTE);
                return;
            }
            const v = (id) => document.getElementById(id)?.value.trim() || "";
            const anterior = lerClienteSalvo() || {};
            const dados = { ...anterior, nome: v("identificacao-nome"), telefone: v("identificacao-telefone") };
            // Endereço só é atualizado quando o pedido é de entrega (retirada não apaga o endereço salvo)
            if (tipoEntrega === "delivery") Object.assign(dados, {
                cep: v("delivery-cep"), rua: v("delivery-address"), numero: v("delivery-numero"),
                bairro: v("delivery-bairro"), bairroOutro: v("delivery-bairro-outro"),
            });
            localStorage.setItem(CHAVE_CLIENTE, JSON.stringify(dados));
        } catch (e) { /* navegador sem armazenamento (aba anônima etc.) — segue sem salvar */ }
    };
    const preencherClienteSalvo = () => {
        const c = lerClienteSalvo();
        if (!c) return;
        const set = (id, valor) => { const el = document.getElementById(id); if (el && valor && !el.value) el.value = valor; };
        set("identificacao-nome", c.nome);
        set("identificacao-telefone", c.telefone);
        set("delivery-cep", c.cep);
        set("delivery-address", c.rua);
        set("delivery-numero", c.numero);
        const select = document.getElementById("delivery-bairro");
        if (c.bairro && [...select.options].some((o) => o.value === c.bairro)) {
            select.value = c.bairro;
            set("delivery-bairro-outro", c.bairroOutro);
            select.dispatchEvent(new Event("change"));
        }
        document.getElementById("dados-salvos-aviso").hidden = false;
    };
    document.getElementById("dados-salvos-limpar").addEventListener("click", () => {
        try { localStorage.removeItem(CHAVE_CLIENTE); } catch (e) { /* ignora */ }
        ["identificacao-nome", "identificacao-telefone", "delivery-cep", "delivery-address", "delivery-numero", "delivery-bairro-outro"]
            .forEach((id) => { document.getElementById(id).value = ""; });
        const select = document.getElementById("delivery-bairro");
        select.value = "";
        select.dispatchEvent(new Event("change"));
        document.getElementById("dados-salvos-aviso").hidden = true;
        document.getElementById("delivery-address").focus();
    });

    // --- GRAVAÇÃO DO PEDIDO NO BANCO (coleção "pedidos") ---
    // Usado pelo painel de Pedidos do admin (etapas + aviso ao cliente) e pelos relatórios.
    // Inclui telefone e endereço para a loja atender o pedido; as regras do Firestore deixam
    // o site só CRIAR pedidos — ver, editar e apagar é só no admin logado.
    // "token" é um código aleatório que vai no link de avaliação (só quem recebeu o pedido avalia).
    const gravarPedido = async (d) => {
        try {
            const itens = carrinho.slice(0, 50).map((item) => ({
                nome: String(item.nome || "").slice(0, 80),
                tamanho: String(item.tamanhoSelecionado || item.nomeTamanhoBase || "").slice(0, 40),
                quantidade: Number(item.quantidade) || 1,
                preco: Math.round((Number(item.preco) || 0) * 100) / 100,
                // Complementos, extras e adicionais escolhidos (mesmo texto do carrinho)
                detalhes: detalhesDoItem(item).join(" · ").slice(0, 600),
                // Estrutura usada no cálculo de custo/lucro do admin
                produtoId: Number(item.id) || null,
                extras: Number(item.complementosExtras) || 0,
                adicionais: (item.adicionaisSelecionados || []).slice(0, 30).map((ad) => String(ad.nome || "").slice(0, 40)),
                // Sabor/opção escolhida (usada pelo controle de estoque do admin)
                opcao: String(item.opcaoInclusaSelecionada || "").slice(0, 60),
            }));
            const v = (id) => (document.getElementById(id)?.value || "").trim();
            const token = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
            const arred = (v) => Math.round((Number(v) || 0) * 100) / 100;
            await db.collection("pedidos").add({
                numero: d.numeroDoDia || null,
                codigo: String(d.codigo || "").slice(0, 12),
                dia: hojeEmSaoPaulo().iso,
                criadoEm: firebase.firestore.FieldValue.serverTimestamp(),
                origem: "site",
                tipo: tipoEntrega === "delivery" ? "entrega" : "retirada",
                bairro: tipoEntrega === "delivery" ? String(bairroEscolhido() || "").slice(0, 60) : "",
                cliente: String(d.nome || "").trim().slice(0, 80),
                telefone: v("identificacao-telefone").replace(/\D/g, "").slice(0, 13),
                endereco: tipoEntrega === "delivery" ? {
                    rua: v("delivery-address").slice(0, 120),
                    numero: v("delivery-numero").slice(0, 10),
                    bairro: String(bairroEscolhido() || "").slice(0, 60),
                    cep: v("delivery-cep").slice(0, 9),
                } : null,
                observacoes: (notaIntervalo + v("observacoes-input")).trim().slice(0, 500),
                talher: !!document.getElementById("talher-checkbox")?.checked,
                troco: d.paymentMethod === "Dinheiro" ? v("troco-para").slice(0, 10) : "",
                pagamento: String(d.paymentMethod || "").slice(0, 60),
                status: "recebido",
                token,
                itens,
                qtdItens: itens.reduce((a, i) => a + i.quantidade, 0),
                subtotal: arred(d.subtotal),
                desconto: arred(d.discountAmount),
                taxaEntrega: arred(d.taxaEntrega),
                total: arred(d.total),
            });
        } catch (e) {
            console.warn("Não foi possível gravar o pedido para o relatório:", e);
        }
    };

    // --- HORÁRIO DE FUNCIONAMENTO ---
    // Fora do horário (ou com os pedidos pausados) o cliente vê o cardápio e monta o carrinho,
    // mas não consegue enviar — assim não chega pedido que ninguém vai atender.
    const DIAS_SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
    const minutos = (h) => { const [a, b] = String(h || "").split(":").map(Number); return Number.isFinite(a) ? a * 60 + (b || 0) : null; };
    const horaBonita = (h) => { const [a, b] = String(h).split(":"); return `${Number(a)}h${b && b !== "00" ? b : ""}`; };
    let notaIntervalo = ""; // preenchida quando o cliente envia durante o intervalo

    // Hora oficial de Brasília: não depende do relógio nem do fuso do celular do cliente.
    // Pega a hora do servidor do site (cabeçalho "Date") e guarda a diferença para o aparelho.
    let difRelogio = 0;
    const sincronizarRelogio = async () => {
        try {
            const r = await fetch(location.href.split("#")[0], { method: "HEAD", cache: "no-store" });
            const s = Date.parse(r.headers.get("Date") || "");
            if (Number.isFinite(s)) difRelogio = s - Date.now();
        } catch (e) { /* sem internet: usa o relógio do aparelho */ }
    };
    const fmtSP = new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    const agoraSP = () => {
        const p = Object.fromEntries(fmtSP.formatToParts(new Date(Date.now() + difRelogio)).map((x) => [x.type, x.value]));
        return { d: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday), m: (Number(p.hour) % 24) * 60 + Number(p.minute) };
    };

    // Mensagem do "Pausar pedidos", conforme o motivo escolhido no painel (null = não está pausado)
    const mensagemPausa = (hs) => {
        if (!configLoja.lojaPausada) return null;
        const motivo = configLoja.pausaMotivo || "rapida";
        // "Encerramos por hoje" vale só no dia em que foi marcado: no dia seguinte a loja volta sozinha
        if (motivo === "encerrou" && configLoja.pausaDia && configLoja.pausaDia !== hojeEmSaoPaulo().iso) return null;
        if (motivo === "demanda") return "Estamos com muitos pedidos agora 🔥 Pausamos por um tempinho para dar conta de todos com carinho. Já já voltamos! 💜";
        if (motivo === "outro" && String(configLoja.pausaTexto || "").trim()) return String(configLoja.pausaTexto).trim().slice(0, 160);
        if (motivo === "encerrou") {
            // Próxima abertura a partir de amanhã
            let volta = "";
            if (hs.length === 7) {
                const { d } = agoraSP();
                for (let k = 1; k < 8 && !volta; k++) {
                    const h = hs[(d + k) % 7] || {};
                    if (h.aberto && h.abre) volta = `${k === 1 ? "Amanhã" : DIAS_SEMANA[(d + k) % 7].replace(/^./, (c) => c.toUpperCase())} abrimos às ${horaBonita(h.abre)}.`;
                }
            }
            return `Encerramos os pedidos de hoje mais cedo devido à alta demanda 💜 Obrigada pelo carinho!${volta ? " " + volta : ""}`;
        }
        return "Pausamos os pedidos por um momento. Já já voltamos! 💜";
    };
    const statusLoja = () => {
        const hs = Array.isArray(configLoja.horarios) ? configLoja.horarios : [];
        const pausa = mensagemPausa(hs);
        if (pausa) return { aberta: false, pausa: true, msg: pausa };
        if (!configLoja.horarioAtivo || hs.length !== 7) return { aberta: true };
        const { d, m } = agoraSP();
        const dia = (i, forcar) => {
            const h = hs[(i + 7) % 7] || {}; const a = minutos(h.abre), f = minutos(h.fecha);
            const pi = minutos(h.pausaIni), pf = minutos(h.pausaFim);
            return (h.aberto || forcar) && a !== null && f !== null ? { a, f, abre: h.abre, pi, pf, volta: h.pausaFim } : null;
        };
        // "Abrir agora" (painel): hoje aceita desde já, até o fechamento normal — mesmo em dia de folga
        const abertoAgora = !!configLoja.abertoAgoraDia && configLoja.abertoAgoraDia === hojeEmSaoPaulo().iso;
        const hoje = dia(d) || (abertoAgora ? dia(d, true) : null), ontem = dia(d - 1);
        // (vale também quando o dia fecha depois da meia-noite, ex.: 18:00 às 00:00)
        if (abertoAgora && hoje && m < hoje.a) return { aberta: true };
        if (hoje && (hoje.f > hoje.a ? m >= hoje.a && m < hoje.f : m >= hoje.a)) {
            // Intervalo do dia (ex.: fecha das 17h às 18h)
            if (hoje.pi !== null && hoje.pf !== null && hoje.pf > hoje.pi && m >= hoje.pi && m < hoje.pf)
                return { aberta: false, intervalo: configLoja.aceitarNoIntervalo !== false, volta: horaBonita(hoje.volta),
                    msg: `Estamos no intervalo agora. Voltamos hoje às ${horaBonita(hoje.volta)} 💜` };
            return { aberta: true };
        }
        if (ontem && ontem.f <= ontem.a && m < ontem.f) return { aberta: true }; // passou da meia-noite
        // Acabou de fechar: dentro da tolerância o cliente ainda pode enviar para a loja confirmar
        const tol = Math.max(0, Math.min(180, Number(configLoja.toleranciaMin ?? 60) || 0));
        if (tol) {
            const fimAbs = (x, desloc) => (x.f > x.a ? x.f : x.f + 1440) + desloc; // fechamento em minutos a partir de hoje 0h
            const f = [hoje && fimAbs(hoje, 0), ontem && fimAbs(ontem, -1440)].find((x) => typeof x === "number" && m >= x && m < x + tol);
            if (f !== undefined) {
                const hf = ((f % 1440) + 1440) % 1440;
                return { aberta: false, foraHorario: true, msg: `Acabamos de fechar (fechamos às ${horaBonita(`${Math.floor(hf / 60)}:${String(hf % 60).padStart(2, "0")}`)}) 💜` };
            }
        }
        // Próxima abertura
        for (let k = 0; k < 8; k++) {
            const x = dia(d + k);
            if (!x || (k === 0 && x.a <= m)) continue;
            const quando = k === 0 ? "hoje" : k === 1 ? "amanhã" : DIAS_SEMANA[(d + k) % 7];
            return { aberta: false, msg: `Estamos fechados agora. Abrimos ${quando} às ${horaBonita(x.abre)} 💜` };
        }
        return { aberta: false, msg: "Estamos fechados no momento." };
    };
    const avisoFechado = document.createElement("div");
    avisoFechado.className = "aviso-fechado";
    avisoFechado.setAttribute("role", "status");
    avisoFechado.hidden = true;
    document.querySelector("header")?.insertAdjacentElement("afterend", avisoFechado);
    const atualizarStatusLoja = () => {
        const st = statusLoja();
        avisoFechado.hidden = st.aberta;
        if (!st.aberta) avisoFechado.innerHTML = st.intervalo
            ? `<i class="fa-solid fa-mug-hot" aria-hidden="true"></i> <span><strong>${st.msg}</strong> Se quiser, já pode enviar seu pedido: ele fica na fila e preparamos assim que voltarmos.</span>`
            : st.foraHorario
            ? `<i class="fa-solid fa-moon" aria-hidden="true"></i> <span><strong>${st.msg}</strong> Se quiser, ainda dá para enviar seu pedido: a loja confirma pelo WhatsApp se consegue preparar.</span>`
            : `<i class="fa-solid fa-moon" aria-hidden="true"></i> <span><strong>${st.msg}</strong> Você pode olhar o cardápio e montar seu pedido.</span>`;
        finishOrderBtn.classList.toggle("loja-fechada", !st.aberta && !st.intervalo && !st.foraHorario);
        return st;
    };
    atualizarStatusLoja();
    sincronizarRelogio().then(atualizarStatusLoja);
    // Com a loja fechada, confere a cada minuto se a dona abriu antes do horário ou retomou a pausa
    const CHAVES_STATUS = ["lojaPausada", "horarioAtivo", "horarios", "aceitarNoIntervalo", "toleranciaMin", "pausaMotivo", "pausaTexto", "pausaDia", "abertoAgoraDia"];
    const recarregarStatus = async () => {
        try {
            const doc = await db.collection("configuracoes").doc("geral").get();
            if (doc.exists) { const d = doc.data(); CHAVES_STATUS.forEach((k) => { if (k in d) configLoja[k] = d[k]; }); }
        } catch (e) { /* sem internet: segue com o que já tinha */ }
    };
    setInterval(async () => {
        if (!statusLoja().aberta && !document.hidden) await recarregarStatus();
        atualizarStatusLoja();
    }, 60000);

    const finalizarPedido = async () => {
        // Confere de novo o horário/pausa no banco (a dona pode ter pausado com a página já aberta)
        await recarregarStatus();
        const st = atualizarStatusLoja();
        notaIntervalo = "";
        if (!st.aberta && st.intervalo) {
            // Intervalo: o cliente decide se já manda (fica na fila) ou envia mais tarde
            const ok = confirm(`Estamos no intervalo e voltamos hoje às ${st.volta}.\n\nVocê pode enviar seu pedido agora: ele fica na fila e começamos a preparar assim que voltarmos.\n\nOK = enviar agora\nCancelar = enviar mais tarde (seu carrinho fica guardado)`);
            if (!ok) return;
            notaIntervalo = `⏰ Pedido feito no intervalo — preparar a partir das ${st.volta}. `;
        } else if (!st.aberta && st.foraHorario) {
            // Fora do horário (sem pausa): o cliente pode enviar, sabendo que a loja ainda vai confirmar
            const ok = confirm(`${st.msg.replace(/ 💜$/, "")}.\n\nVocê pode enviar seu pedido mesmo assim: ele chega para a loja, que vai confirmar pelo WhatsApp se consegue preparar agora.\n\nOK = enviar e aguardar a confirmação\nCancelar = enviar mais tarde (seu carrinho fica guardado)`);
            if (!ok) return;
            notaIntervalo = "⏰ Pedido enviado fora do horário — aguardando a confirmação da loja. ";
        } else if (!st.aberta) { alert(st.msg + "\n\nSeu carrinho fica guardado — é só enviar quando estivermos abertos."); return; }
        // Rede de segurança: os campos já foram validados etapa a etapa, mas confere
        // de novo aqui (ex: caso o cliente volte numa etapa pelos pontinhos e apague algo).
        if (carrinho.length === 0) {
            alert("Seu carrinho está vazio.");
            return;
        }

        const fieldsToValidate = tipoEntrega === "delivery"
            ? ["delivery-cep", "delivery-address", "delivery-numero", "delivery-bairro",
                ...(document.getElementById("delivery-bairro").value === "__outro" ? ["delivery-bairro-outro"] : []),
                "identificacao-nome", "identificacao-telefone"]
            : ["pickup-date", "pickup-time", "identificacao-nome", "identificacao-telefone"];

        if (!validarCampos(fieldsToValidate)) return;
        if (finishOrderBtn.dataset.enviando) return;

        // Abre a aba do WhatsApp já no clique (antes de esperar o banco) — senão o celular
        // bloqueia a janela por achar que não foi o cliente que pediu.
        const janelaWhats = window.open("", "_blank");
        finishOrderBtn.dataset.enviando = "1";
        const textoBotao = finishOrderBtn.innerHTML;
        finishOrderBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Gerando nº do pedido...`;

        let numeroDoDia = null;
        try { numeroDoDia = await proximoNumeroDoDia(); }
        catch (e) { console.warn("Numeração diária indisponível, usando código aleatório:", e); }
        finishOrderBtn.innerHTML = textoBotao;
        delete finishOrderBtn.dataset.enviando;

        // O número do dia (1, 2, 3…) fica só para a loja (painel); o cliente vê o código curto
        const codigo = gerarIdPedido();
        const pedidoId = codigo;
        const cabecalhoPedido = `*Pedido #${codigo}* — ${hojeEmSaoPaulo().br}`;
        const numeroWhatsApp = configLoja.whatsapp;
        const itensPedido = carrinho.map((item, i) => itemDetalhadoWhatsApp(item, i + 1)).join("\n\n");
        const subtotal = carrinho.reduce(
            (acc, item) => acc + item.preco * item.quantidade,
            0,
        );
        const discountAmount = calcularDesconto(subtotal);
        let cupomInfo = "";
        if (appliedCoupon) {
            cupomInfo = `\n*Cupom Aplicado:* ${appliedCoupon.codigo} (${formatarMoeda(
                discountAmount,
            )})`;
        }

        const taxaEntrega = taxaEntregaAtual();
        const taxaInfo = tipoEntrega === "delivery" ? `\n*Taxa de entrega:* ${textoTaxaEntrega()}` : "";
        const total = subtotal - discountAmount + taxaEntrega;
        const qtdItens = carrinho.reduce((acc, i) => acc + i.quantidade, 0);
        const bairroTaxa = tipoEntrega === "delivery" && bairroEscolhido() ? ` (${bairroEscolhido()})` : "";
        let mensagem = `*-- NOVO PEDIDO ${configLoja.nomeLoja} --*\n${cabecalhoPedido}\n\n`
            + `🧾 *ITENS DO PEDIDO*\n\n${itensPedido}\n\n`
            + `-------------------------\n`
            + `*Subtotal (${qtdItens} ${qtdItens === 1 ? "item" : "itens"}):* ${formatarMoeda(subtotal)}`
            + (appliedCoupon ? `\n*Desconto (cupom ${appliedCoupon.codigo}):* - ${formatarMoeda(discountAmount)}` : "")
            + (tipoEntrega === "delivery" ? `\n*Taxa de entrega${bairroTaxa}:* ${textoTaxaEntrega()}` : "")
            + `\n💰 *TOTAL: ${formatarMoeda(total)}*`
            + `\n-------------------------\n\n`;

        const paymentMethod = document.querySelector(
            'input[name="payment"]:checked',
        ).value;
        let paymentInfo = `*Forma de Pagamento:* ${paymentMethod}`;
        if (paymentMethod === "Dinheiro") {
            const troco = document.getElementById("troco-para").value;
            paymentInfo += troco
                ? ` (Troco para R$ ${troco})`
                : " (Não precisa de troco)";
        }
        const precisaTalher = document.getElementById("talher-checkbox")?.checked;
        const observacoes = document.getElementById("observacoes-input")?.value.trim();
        if (precisaTalher) paymentInfo += `\n*Colher/canudo descartável:* Sim`;
        if (notaIntervalo) paymentInfo += `\n*${notaIntervalo.trim()}*`;
        if (observacoes) paymentInfo += `\n*Observações:* ${observacoes}`;

        const nome = document.getElementById("identificacao-nome").value;
        const telefone = document.getElementById("identificacao-telefone").value;

        if (tipoEntrega === "delivery") {
            const cep = document.getElementById("delivery-cep").value.trim();

            mensagem += `*Tipo de Pedido:* Entrega${configLoja.tempoEntrega ? ` (estimativa: ${configLoja.tempoEntrega})` : ""}\n\n*Nome:* ${nome}\n*Telefone:* ${telefone}\n*Endereço:* ${enderecoCompleto()}${cep ? `\n*CEP:* ${cep}` : ""}\n\n${paymentInfo}`;
        } else {
            const dataInput = document.getElementById("pickup-date").value;
            const hora = document.getElementById("pickup-time").value;
            const [year, month, day] = dataInput.split("-");
            const dataFormatada = `${day}/${month}/${year}`;

            mensagem += `*Tipo de Pedido:* Retirada\n\n*Nome para Retirada:* ${nome}\n*Telefone:* ${telefone}\n*Data Agendada:* ${dataFormatada}\n*Hora Agendada:* ${hora}\n\n${paymentInfo}`;
        }

        const url = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensagem)}`;
        // Grava o pedido no banco (para o relatório de horários no admin). Não trava o envio:
        // se a gravação falhar ou demorar, o pedido segue normalmente pelo WhatsApp.
        const gravacao = gravarPedido({ numeroDoDia, pedidoId, codigo, subtotal, discountAmount, taxaEntrega, total, paymentMethod, nome });
        if (janelaWhats && !janelaWhats.closed) janelaWhats.location.href = url;
        else {
            // Sem aba nova, a página vai sair daqui: espera a gravação (no máximo 2,5s) antes
            await Promise.race([gravacao, new Promise((r) => setTimeout(r, 2500))]);
            window.location.href = url;
        }
        salvarCliente();
        document.getElementById("pedido-sucesso-pix").hidden = !/pix/i.test(paymentMethod || "");
        mostrarSucesso(`#${codigo}`);
    };

    // --- EVENT LISTENERS ---
    cartIcon.addEventListener("click", abrirCarrinho);
    closeCartBtn.addEventListener("click", fecharCarrinho);
    cartOverlay.addEventListener("click", fecharCarrinho);
    applyCouponBtn.addEventListener("click", applyCoupon);
    finishOrderBtn.addEventListener("click", finalizarPedido);
    viewCartBannerBtn.addEventListener("click", abrirCarrinho);

    // Chips de filtro acima da grade de produtos (recriados a cada render, por isso delegado)
    document.getElementById("products-heading").addEventListener("click", (e) => {
        const chip = e.target.closest(".category-chip");
        if (!chip) return;
        selecionarCategoria(chip.dataset.category);
    });

    // Clicar numa promoção do carrossel abre o produto
    promoTrack?.addEventListener("click", (e) => {
        const card = e.target.closest(".promo-card");
        if (card) abrirDetalhe(Number.parseInt(card.dataset.id));
    });

    // Event listener para campo de busca
    searchInput.addEventListener("input", (e) => {
        termoBusca = e.target.value;
        filtrarEMostrarProdutos();
    });

    document
        .querySelector(".products-container")
        .addEventListener("click", (e) => {
            const productCard = e.target.closest(".product-card");
            if (!productCard) return;
            const produtoId = Number.parseInt(productCard.dataset.id);
            if (e.target.matches(".product-button") && !productCard.dataset.precisaDetalhe) {
                // Produto sem nenhuma personalização (tamanho único, sem complementos/adicionais/opção)
                // adiciona direto ao carrinho, sem precisar abrir o modal.
                adicionarAoCarrinho(produtoId, productCard, {});
            } else {
                // Qualquer outro clique no card (foto, nome, descrição, ou o botão quando o
                // produto precisa de escolha) abre os detalhes pra o cliente personalizar.
                abrirDetalhe(produtoId);
            }
        });
    cartBody.addEventListener("click", (e) => {
        const cartItem = e.target.closest(".cart-item");
        if (cartItem) {
            const chave = cartItem.dataset.key;
            if (e.target.matches(".quantity-btn"))
                alterarQuantidade(chave, e.target.dataset.action);
            if (e.target.closest(".cart-item-editar")) {
                const item = carrinho.find((i) => i._chave === chave);
                if (item) { fecharCarrinho(); abrirDetalhe(item.id, item); }
                return;
            }
            if (e.target.matches(".remove-item-btn")) {
                carrinho = carrinho.filter((i) => i._chave !== chave);
                atualizarCarrinho();
            }
        }
    });

    deliveryToggleBtns.forEach((btn) =>
        btn.addEventListener("click", () => {
            deliveryToggleBtns.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            tipoEntrega = btn.dataset.option;
            if (tipoEntrega === "delivery") {
                deliveryForm.style.display = "block";
                pickupForm.style.display = "none";
            } else {
                deliveryForm.style.display = "none";
                pickupForm.style.display = "block";
            }
            atualizarCarrinho();
        }),
    );

    document.querySelectorAll('input[name="payment"]').forEach((radio) => {
        radio.addEventListener("change", (e) => {
            trocoContainer.style.display =
                e.target.value === "Dinheiro" ? "block" : "none";
            document
                .querySelectorAll(".payment-option")
                .forEach((label) => label.classList.remove("selected"));
            e.target.closest(".payment-option").classList.add("selected");
        });
    });

    // --- MÁSCARAS DOS CAMPOS ---
    // Celular: só números, no máximo 11 (DDD + 9 dígitos), formatado como (51) 99999-9999
    const telefoneInput = document.getElementById("identificacao-telefone");
    telefoneInput.addEventListener("input", () => {
        let d = telefoneInput.value.replace(/\D/g, "");
        // Colou com +55 (ou 0 da operadora na frente): tira e fica só DDD + número
        if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
        if (d.length > 11 && d.startsWith("0")) d = d.replace(/^0+/, "");
        d = d.slice(0, 11);
        let v = d;
        if (d.length > 2) v = `(${d.slice(0, 2)}) ${d.slice(2)}`;
        if (d.length > 7) v = `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
        telefoneInput.value = v;
        if (d.length === 11 && d[2] === "9") telefoneInput.classList.remove("error");
    });

    // CEP: só números, formatado como 00000-000. Com os 8 dígitos, busca rua e bairro
    // no ViaCEP (serviço gratuito dos Correios) — se falhar, o cliente digita normalmente.
    const cepInput = document.getElementById("delivery-cep");
    let ultimoCepBuscado = "";
    cepInput.addEventListener("input", async () => {
        const d = cepInput.value.replace(/\D/g, "").slice(0, 8);
        cepInput.value = d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
        if (d.length === 0 || d.length === 8) cepInput.classList.remove("error");
        if (d.length !== 8 || d === ultimoCepBuscado) return;
        ultimoCepBuscado = d;
        try {
            const resp = await fetch(`https://viacep.com.br/ws/${d}/json/`);
            const dados = await resp.json();
            if (dados.erro) return;
            const ruaEl = document.getElementById("delivery-address"),
                bairroEl = document.getElementById("delivery-bairro");
            if (dados.logradouro && !ruaEl.value.trim()) { ruaEl.value = dados.logradouro; ruaEl.classList.remove("error"); }
            // Seleciona o bairro da lista se o nome bater (ignorando acento/maiúscula)
            if (dados.bairro && !bairroEl.value) {
                const op = [...bairroEl.options].find((o) => o.value && o.value !== "__outro"
                    && o.value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() === dados.bairro.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase());
                if (op) { bairroEl.value = op.value; bairroEl.dispatchEvent(new Event("change")); }
            }
            document.getElementById("delivery-numero").focus();
        } catch (e) {
            console.warn("Não foi possível consultar o CEP:", e);
        }
    });

    // Remove o erro ao digitar
    document
        .querySelectorAll(
            "#delivery-form-container input[required], #pickup-form-container input[required], #pickup-form-container select[required], #cart-step-4 input[required]",
        )
        .forEach((input) => {
            input.addEventListener("input", () => {
                if (input.value.trim() !== "") input.classList.remove("error");
            });
        });

    // Navegação entre as 5 etapas do carrinho
    cartNavAvancar.addEventListener("click", () => {
        if (!validarEtapaAtual()) return;
        if (etapaAtual < 5) mostrarEtapa(etapaAtual + 1);
    });
    cartNavVoltar.addEventListener("click", () => {
        if (etapaAtual > 1) mostrarEtapa(etapaAtual - 1);
    });
    cartStepsIndicator.addEventListener("click", (e) => {
        const dot = e.target.closest(".cart-step-dot");
        if (!dot) return;
        const step = Number(dot.dataset.step);
        if (step <= etapaMaxAlcancada) mostrarEtapa(step);
    });
    novoPedidoBtn.addEventListener("click", iniciarNovoPedido);

    // Clicar no logo volta pro topo (substitui o link "Início" do menu, que não cabia no celular)
    document.querySelector(".logo")?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

    // --- ENTREGA: TAXA POR BAIRRO ---
    // Lista de bairros/taxas vem de configuracoes/geral.taxasEntrega (editável no admin).
    const OPCAO_OUTRO_BAIRRO = "__outro";
    const bairroSelect = document.getElementById("delivery-bairro"),
        bairroOutroGroup = document.getElementById("delivery-bairro-outro-group"),
        bairroOutroInput = document.getElementById("delivery-bairro-outro"),
        deliveryFeeNotice = document.getElementById("delivery-fee-notice");
    const taxasEntrega = () => (Array.isArray(configLoja.taxasEntrega) ? configLoja.taxasEntrega : [])
        .filter((t) => t && t.bairro)
        .map((t) => ({
            bairro: String(t.bairro).trim(),
            // taxa vazia = ainda não definida → "a combinar pelo WhatsApp"
            taxa: (t.taxa === null || t.taxa === undefined || t.taxa === "") ? null : (Number(t.taxa) || 0),
            // pedido a partir deste valor (soma dos itens) não paga entrega nesse bairro; 0 = não tem
            gratisAcima: Number(t.gratisAcima) || 0,
        }));
    const subtotalItens = () => carrinho.reduce((acc, item) => acc + item.preco * item.quantidade, 0);
    const infoBairro = () => taxasEntrega().find((x) => x.bairro === bairroSelect.value) || null;
    const gratisPorValor = (b) => !!(b && b.gratisAcima > 0 && subtotalItens() >= b.gratisAcima);
    const semAcento = (t) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

    const montarBairros = () => {
        const lista = taxasEntrega();
        const porTaxa = {};
        lista.forEach((t) => { (porTaxa[t.taxa] = porTaxa[t.taxa] || []).push(t.bairro); });
        bairroSelect.innerHTML = `<option value="" disabled selected>Selecione</option>` +
            Object.keys(porTaxa).sort((a, b) => (a === "null") - (b === "null") || Number(a) - Number(b)).map((taxa) => `
                <optgroup label="${taxa === "null" ? "Taxa a combinar" : `Taxa ${formatarMoeda(Number(taxa))}`}">
                    ${porTaxa[taxa].map((b) => `<option value="${b}">${b}</option>`).join("")}
                </optgroup>`).join("") +
            (configLoja.aceitarOutrosBairros !== false ? `<option value="${OPCAO_OUTRO_BAIRRO}">Outro bairro (taxa a combinar)</option>` : "");
    };

    const bairroEscolhido = () => bairroSelect.value === OPCAO_OUTRO_BAIRRO
        ? bairroOutroInput.value.trim()
        : bairroSelect.value;
    // null = taxa a combinar (bairro fora da lista) ou bairro ainda não escolhido
    // Entrega grátis por rua/CEP (ex.: a rua da loja). Rua: compara o nome sem acento,
    // aceitando "R." e "Rua" (Rua 37 = rua 37 = R. 37 = R 37). CEP: só os 8 números.
    const normRua = (t) => semAcento(t).replace(/^(rua\b|r\.|r\s)\s*/, "").replace(/[^a-z0-9]+/g, " ").trim();
    const entregaGratisAqui = () => {
        if (tipoEntrega !== "delivery") return false;
        const regras = Array.isArray(configLoja.entregaGratis) ? configLoja.entregaGratis : [];
        const cep = (document.getElementById("delivery-cep")?.value || "").replace(/\D/g, "");
        const rua = normRua(document.getElementById("delivery-address")?.value || "");
        return regras.some((r) => {
            const so = String(r || "").replace(/\D/g, "");
            if (/^\d{5}-?\d{3}$/.test(String(r).trim())) return cep.length === 8 && cep === so;
            return rua && rua === normRua(r);
        });
    };
    const taxaDoBairro = () => {
        if (entregaGratisAqui()) return 0;
        const t = infoBairro();
        if (gratisPorValor(t)) return 0;
        return t ? t.taxa : null;
    };
    const taxaEntregaAtual = () => (tipoEntrega === "delivery" ? (taxaDoBairro() || 0) : 0);
    const textoTaxaEntrega = () => {
        if (entregaGratisAqui()) return "Grátis (rua da loja)";
        if (bairroSelect.value === OPCAO_OUTRO_BAIRRO) return "a combinar pelo WhatsApp";
        const b = infoBairro();
        if (!b) return "";
        if (gratisPorValor(b)) return `Grátis (pedido a partir de ${formatarMoeda(b.gratisAcima)})`;
        if (b.taxa === null) return "a combinar pelo WhatsApp";
        return b.taxa > 0 ? formatarMoeda(b.taxa) : "Grátis";
    };

    const atualizarAvisoEntrega = () => {
        const tempo = configLoja.tempoEntrega ? `<i class="fa-regular fa-clock" aria-hidden="true"></i> Tempo estimado de entrega: <strong>${configLoja.tempoEntrega}</strong>` : "";
        let taxa = "Escolha o bairro para ver a taxa de entrega.";
        if (entregaGratisAqui()) taxa = `<i class="fa-solid fa-gift" aria-hidden="true"></i> <strong>Entrega grátis</strong> — você é nosso vizinho de rua! 💜`;
        else if (bairroSelect.value === OPCAO_OUTRO_BAIRRO) taxa = "Para bairros fora da lista, a taxa é combinada pelo WhatsApp.";
        else if (infoBairro()) {
            const b = infoBairro();
            taxa = `<i class="fa-solid fa-motorcycle" aria-hidden="true"></i> Taxa de entrega para <strong>${bairroSelect.value}</strong>: <strong>${textoTaxaEntrega()}</strong>`;
            if (b.gratisAcima && !gratisPorValor(b)) taxa += `<br><i class="fa-solid fa-gift" aria-hidden="true"></i> Entrega grátis a partir de <strong>${formatarMoeda(b.gratisAcima)}</strong> em produtos — faltam ${formatarMoeda(b.gratisAcima - subtotalItens())}`;
        }
        deliveryFeeNotice.innerHTML = `${taxa}${tempo ? `<br>${tempo}` : ""}`;
    };

    bairroSelect.addEventListener("change", () => {
        const outro = bairroSelect.value === OPCAO_OUTRO_BAIRRO;
        bairroOutroGroup.hidden = !outro;
        bairroOutroInput.required = outro;
        bairroSelect.classList.remove("error");
        if (outro) bairroOutroInput.focus();
        atualizarAvisoEntrega();
        atualizarCarrinho();
    });
    bairroOutroInput.addEventListener("input", () => {
        if (bairroOutroInput.value.trim()) bairroOutroInput.classList.remove("error");
    });

    // Rua ou CEP mudou → confere a entrega grátis (com uma pausa curta enquanto digita)
    let _timerGratis = null;
    ["delivery-address", "delivery-cep"].forEach((id) => document.getElementById(id)?.addEventListener("input", () => {
        clearTimeout(_timerGratis);
        _timerGratis = setTimeout(() => { atualizarAvisoEntrega(); atualizarCarrinho(); }, 350);
    }));

    montarBairros();
    atualizarAvisoEntrega();
    preencherClienteSalvo();

    // Cupom: sem nenhum cupom ativo e válido cadastrado, o campo nem aparece no carrinho
    const temCupomAtivo = coupons.some((c) => c.ativo !== false
        && !(c.validade && new Date(`${c.validade}T23:59:59`) < new Date()));
    if (!temCupomAtivo) {
        document.querySelector(".coupon-container")?.setAttribute("hidden", "");
        couponFeedback.hidden = true;
    }

    // --- AVALIAÇÕES APROVADAS (seção "O que nossos clientes dizem") ---
    // Só lê as que a dona marcou "Mostrar na loja" no admin (as regras do banco exigem o filtro).
    const carregarAvaliacoesLoja = async () => {
        const secao = document.getElementById("avaliacoes"), track = document.getElementById("reviews-track");
        if (!secao) return;
        try {
            const snap = await db.collection("avaliacoes").where("aprovada", "==", true).limit(30).get();
            const lista = snap.docs.map((d) => d.data())
                .filter((a) => a.aprovada === true && a.comentario)
                .sort((a, b) => ((b.criadoEm?.toMillis?.() || 0) - (a.criadoEm?.toMillis?.() || 0)))
                .slice(0, 9);
            const google = String(configLoja.googleReviewUrl || CONFIG_PADRAO.googleReviewUrl || "").trim();
            const botaoGoogle = /^https:\/\//.test(google) ? `
                <a class="btn-google-review" href="${google.replace(/"/g, "")}" target="_blank" rel="noopener">
                    <i class="fa-brands fa-google" aria-hidden="true"></i> Já provou? Avalie a gente no Google ⭐
                </a>` : "";
            if (!lista.length && !botaoGoogle) return;
            const esc = (t) => String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
            track.innerHTML = lista.map((a) => `
                <figure class="review-card">
                    <div class="review-stars" aria-label="${a.nota} de 5 estrelas">${"★".repeat(a.nota)}<span>${"★".repeat(5 - a.nota)}</span></div>
                    <blockquote>“${esc(a.comentario)}”</blockquote>
                    <figcaption>— ${esc(a.nome || "Cliente")}</figcaption>
                </figure>`).join("");
            track.hidden = !lista.length;
            if (!lista.length) secao.querySelector(".promo-titulo").textContent = "Sua opinião faz a diferença";
            if (botaoGoogle && !secao.querySelector(".btn-google-review")) secao.insertAdjacentHTML("beforeend", botaoGoogle);
            secao.hidden = false;
        } catch (e) {
            console.warn("Avaliações indisponíveis:", e);
        }
    };

    // --- INICIALIZAÇÃO ---
    // Avaliações: só lê o banco quando o cliente rola até perto delas (economiza até 30
    // leituras por visita de quem só faz o pedido). Sem suporte ao observador, lê na hora.
    (() => {
        const secao = document.getElementById("avaliacoes");
        if (!secao || !("IntersectionObserver" in window)) { carregarAvaliacoesLoja(); return; }
        // marcador invisível no lugar da seção (que começa escondida até ter avaliações)
        const marco = document.createElement("div");
        marco.style.cssText = "height:1px;width:100%";
        secao.parentNode.insertBefore(marco, secao);
        const obs = new IntersectionObserver((ents) => {
            if (!ents.some((e) => e.isIntersecting)) return;
            obs.disconnect();
            carregarAvaliacoesLoja();
        }, { rootMargin: "600px 0px" });
        obs.observe(marco);
    })();
    renderPromocoes();
    filtrarEMostrarProdutos();
    atualizarCarrinho();
    mostrarEtapa(1);

    // Confere o cardápio guardado com o do servidor
    _buscaTudo.then((novo) => {
        const texto = JSON.stringify(_ordenar(JSON.parse(JSON.stringify(novo))));
        const mudou = texto !== _cardapioTexto;
        if (mudou) _guardarCardapio(texto);
        // Tela já está com os dados do servidor: libera a próxima atualização automática desta aba
        // (antes a trava ficava presa e, depois da 1ª recarga, as mudanças seguintes não apareciam)
        if (!_cardapioGuardado || !mudou) return;
        let jaRecarregou = false;
        // Só evita recarregar de novo logo em seguida (15 s), para nunca entrar em repetição;
        // depois disso, qualquer mudança nova da Bru volta a atualizar a tela sozinha
        try { jaRecarregou = Date.now() - Number(sessionStorage.getItem("mamonasacai-recarregou") || 0) < 15000; } catch (e) { /* ignora */ }
        if (jaRecarregou) return;
        try { sessionStorage.setItem("mamonasacai-recarregou", String(Date.now())); } catch (e) { /* ignora */ }
        if (!carrinho.length) { location.reload(); return; }
        // Cliente já começou a montar o pedido: não some com o carrinho, só avisa
        const aviso = document.createElement("button");
        aviso.type = "button";
        aviso.className = "aviso-cardapio-novo";
        aviso.innerHTML = '<i class="fa-solid fa-rotate"></i> O cardápio foi atualizado. Toque para ver a versão nova';
        aviso.onclick = () => location.reload();
        document.body.appendChild(aviso);
    }).catch((e) => console.warn("Não foi possível conferir o cardápio:", e));
});
