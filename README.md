# QualiBlocos — site

Site da **QualiBlocos**, fábrica de blocos de concreto em Santa Rita – PB.
Projeto do **Vira Studio**.

Site estático (HTML, CSS e JavaScript, sem framework e sem etapa de build), publicado na **Vercel** a partir deste repositório.

> **Status: prévia de aprovação.** O site está com `noindex` (não aparece no Google) e com imagens provisórias. Veja [docs/PUBLICACAO.md](docs/PUBLICACAO.md) antes de ligar o domínio.

## Estrutura

```
public/            ← tudo o que vai ao ar (a Vercel serve esta pasta)
  index.html       ← todas as páginas; no site publicado cada uma tem endereço próprio (/bloco-estrutural, /calculadora …)
  styles.css       ← design system (cores, tipografia, componentes)
  app.js           ← dados da empresa, produtos, calculadora, orçamento, PJ
  js/qb3d.js       ← modelos 3D dos produtos (three.js)
  js/three.min.js  ← three.js r128
  img/             ← logo, desenhos 3D (p-*.webp) e imagens (i-*.webp)
  robots.txt       ← bloqueia indexação durante a prévia
docs/              ← documentação (não é publicada)
vercel.json        ← configuração da Vercel (pasta public, cache, cabeçalhos)
```

## Páginas

No site publicado as páginas têm endereço real (`/bloco-estrutural`), que funciona ao compartilhar, colar no navegador ou salvar nos favoritos. Links antigos com `#` são convertidos. Na prévia do Claude e em arquivo local o site usa `#`.

| Página | Conteúdo |
|---|---|
| `/` | Topo com ficha dos produtos, produtos, comparativo estrutural × vedação, calculadora, faixa para empresas, onde estamos |
| `/produtos` | Linha completa |
| `/bloco-estrutural` · `/bloco-de-vedacao` · `/canaletas` · `/cobogos` | Página de cada produto: 3D, ficha técnica, aplicações e orçamento direto no WhatsApp |
| `/calculadora` | Conta rápida ou parede por parede → orçamento |
| `/orcamento` | Carrinho → mensagem pronta no WhatsApp |
| `/para-empresas` | Pedido de proposta em 3 etapas → WhatsApp |
| `/contato` | Onde estamos |
| `/a-empresa` | História, missão, visão e valores |
| `/qualidade` · `/privacidade` | Institucional |

## Como editar

### Dados da empresa — `public/app.js`, objeto `INFO`
```js
var INFO = {
  endereco: '…',
  horario: '',      // preencher → aparece em "Onde estamos" e nas Perguntas de balcão
  resposta: '', pagamento: '',  // Perguntas de balcão
  frete: '',        // como o frete é calculado → Onde estamos
  carregamento: '', // horário de carregamento para retirada → Onde estamos
  cidades: [],      // [{ nome, prazo }] com entrega confirmada → lista em Onde estamos + checagem por CEP
  depoimentos: []   // { nome, obra, texto } — só com autorização → mostra a seção "Quem já comprou"
};
```
Campo vazio = bloco escondido. Nada aparece sem dado real.

### Produtos — `public/app.js`, objeto `PROD`
Medidas (`L`, `A`, `W` em cm), textos, aplicações, cuidados e imagens. A ficha técnica de cada produto fica no objeto `FICHA` e a mensagem do botão de WhatsApp em `WAMSG`:
- `img` = desenho 3D;
- `photo` = foto do card;
- `use` = foto de aplicação na página do produto.

### WhatsApp
Número em `var WA = '5583996194051'` (`app.js`) e nos links `wa.me` do `index.html`.

### Trocar imagens
Substitua o arquivo em `public/img/` mantendo o mesmo nome. Formato WebP, de 1200 a 1600 px na maior dimensão.

| Arquivo | Onde aparece |
|---|---|
| `i-fabrica.webp` | Faixa larga abaixo do topo |
| `i-est.webp` · `i-ved.webp` · `i-can.webp` · `i-cob.webp` | Cards dos produtos |
| `i-parede-est.webp` · `i-muro.webp` | Páginas do bloco estrutural e do bloco de vedação |
| `i-vaos.webp` | Chamada da calculadora |
| `i-paletes.webp` | Fundo da faixa "Para empresas" |
| `i-palete.webp` | Onde estamos |

## Compartilhamento
`og.jpg` (1200 × 630) é a imagem do link no WhatsApp; `favicon.ico`, `favicon-32.png` e `apple-touch-icon.png` são os ícones. As URLs absolutas (`og:image`, `og:url`, `canonical`) apontam para `qualiblocos.vercel.app` e mudam quando houver domínio próprio.

## Rodar localmente
```bash
npx serve public
# ou
python3 -m http.server -d public 8080
```

## Publicar (Vercel)
1. Vercel → **Add New → Project** → importar `borbathiago15-oss/qualiblocos`.
2. Framework: **Other**. Build e install em branco. Output: `public` (já definido no `vercel.json`).
3. **Deploy.** Cada `git push` no `main` publica de novo.

Domínio próprio e saída da prévia: [docs/PUBLICACAO.md](docs/PUBLICACAO.md).
