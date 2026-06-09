const http = require("http");
const fs = require("fs");
const path = require("path");

const porta = Number(process.env.PORT) || 5500;
const endereco = "127.0.0.1";
const pastaDoSite = __dirname;

const tiposDeArquivo = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon"
};

const servidor = http.createServer((pedido, resposta) => {
    const enderecoPedido = new URL(pedido.url, `http://${endereco}:${porta}`);
    const caminhoSeguro = path.normalize(decodeURIComponent(enderecoPedido.pathname)).replace(/^(\.\.[/\\])+/, "");
    const arquivoPedido = caminhoSeguro === path.sep ? "index.html" : caminhoSeguro;
    const caminhoArquivo = path.join(pastaDoSite, arquivoPedido);

    if (!caminhoArquivo.startsWith(pastaDoSite)) {
        resposta.writeHead(403);
        resposta.end("Acesso negado");
        return;
    }

    fs.readFile(caminhoArquivo, (erro, conteudo) => {
        if (erro) {
            resposta.writeHead(erro.code === "ENOENT" ? 404 : 500);
            resposta.end(erro.code === "ENOENT" ? "Arquivo nao encontrado" : "Erro no servidor");
            return;
        }

        resposta.writeHead(200, {
            "Content-Type": tiposDeArquivo[path.extname(caminhoArquivo).toLowerCase()] || "application/octet-stream"
        });
        resposta.end(conteudo);
    });
});

servidor.listen(porta, endereco, () => {
    console.log(`FitPlanner rodando em http://${endereco}:${porta}`);
});
