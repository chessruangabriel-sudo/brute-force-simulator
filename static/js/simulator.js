/**
 * simulator.js
 * Cálculo de entropia de senha e tempo estimado de quebra
 * por diferentes cenários de ataque de força bruta.
 * Tudo roda localmente no navegador — nenhuma senha é enviada a servidor.
 */

const CENARIOS = [
    {
        nome: "Online com limite de tentativas",
        descricao: "Login protegido com rate limiting (ex: 10 tentativas/seg)",
        tentativasPorSegundo: 10,
    },
    {
        nome: "Online sem limite de tentativas",
        descricao: "Site mal protegido, sem bloqueio de tentativas (ex: 1.000/seg)",
        tentativasPorSegundo: 1000,
    },
    {
        nome: "Offline — hash lento (bcrypt/argon2)",
        descricao: "Vazamento de banco com hash bem implementado (ex: 10.000/seg)",
        tentativasPorSegundo: 10000,
    },
    {
        nome: "Offline — hash rápido (MD5/SHA1 + GPU)",
        descricao: "Vazamento de banco com hash fraco, quebra via GPU (ex: 10 bilhões/seg)",
        tentativasPorSegundo: 10000000000,
    },
];

function calcularCharsetSize(senha) {
    let tamanho = 0;
    if (/[a-z]/.test(senha)) tamanho += 26;
    if (/[A-Z]/.test(senha)) tamanho += 26;
    if (/[0-9]/.test(senha)) tamanho += 10;
    if (/[^a-zA-Z0-9]/.test(senha)) tamanho += 32; // símbolos comuns
    return tamanho || 1;
}

function calcularEntropiaBits(senha) {
    const charsetSize = calcularCharsetSize(senha);
    if (senha.length === 0) return 0;
    return senha.length * Math.log2(charsetSize);
}

function formatarTempo(segundos) {
    if (!isFinite(segundos) || segundos <= 0) return "instantâneo";

    const unidades = [
        { nome: "segundo", valor: 1 },
        { nome: "minuto", valor: 60 },
        { nome: "hora", valor: 3600 },
        { nome: "dia", valor: 86400 },
        { nome: "ano", valor: 31536000 },
        { nome: "século", valor: 3153600000 },
        { nome: "milênio", valor: 31536000000 },
    ];

    // Números astronomicamente grandes: usa notação científica em "anos"
    const anos = segundos / 31536000;
    if (anos > 1e15) {
        return `${anos.toExponential(2)} anos (praticamente impossível)`;
    }

    for (let i = unidades.length - 1; i >= 0; i--) {
        const valorNaUnidade = segundos / unidades[i].valor;
        if (valorNaUnidade >= 1) {
            const arredondado = valorNaUnidade < 10
                ? valorNaUnidade.toFixed(1)
                : Math.round(valorNaUnidade).toLocaleString("pt-BR");
            const plural = valorNaUnidade >= 2 ? (unidades[i].nome === "mês" ? "meses" : unidades[i].nome + "s") : unidades[i].nome;
            return `${arredondado} ${plural}`;
        }
    }
    return "menos de 1 segundo";
}

function classificarForca(entropiaBits) {
    if (entropiaBits >= 80) return { label: "Muito forte", classe: "forca-otima" };
    if (entropiaBits >= 60) return { label: "Forte", classe: "forca-boa" };
    if (entropiaBits >= 40) return { label: "Moderada", classe: "forca-media" };
    if (entropiaBits >= 20) return { label: "Fraca", classe: "forca-fraca" };
    return { label: "Muito fraca", classe: "forca-pessima" };
}

function renderizarCenarios(entropiaBits) {
    const container = document.getElementById("scenarios");
    container.innerHTML = "";

    const combinacoes = Math.pow(2, entropiaBits);

    CENARIOS.forEach((cenario) => {
        const tempoSegundos = combinacoes / cenario.tentativasPorSegundo / 2; // /2 = tempo médio de quebra
        const tempoFormatado = formatarTempo(tempoSegundos);

        const card = document.createElement("div");
        card.className = "scenario-card";
        card.innerHTML = `
            <div class="scenario-top">
                <span class="scenario-nome">${cenario.nome}</span>
                <span class="scenario-tempo">${tempoFormatado}</span>
            </div>
            <p class="scenario-desc">${cenario.descricao}</p>
        `;
        container.appendChild(card);
    });
}

function atualizarInterface() {
    const senha = document.getElementById("password-input").value;
    const entropiaBits = calcularEntropiaBits(senha);
    const charsetSize = calcularCharsetSize(senha);
    const forca = classificarForca(entropiaBits);

    document.getElementById("stat-length").textContent = senha.length;
    document.getElementById("stat-charset").textContent = charsetSize;

    const entropyEl = document.getElementById("stat-entropy");
    entropyEl.textContent = `${entropiaBits.toFixed(1)} bits`;
    entropyEl.className = `stat-value ${forca.classe}`;

    renderizarCenarios(entropiaBits);
}

document.getElementById("password-input").addEventListener("input", atualizarInterface);

document.getElementById("toggle-visibility").addEventListener("click", () => {
    const input = document.getElementById("password-input");
    input.type = input.type === "password" ? "text" : "password";
});

// Estado inicial
atualizarInterface();