# Checklist — da prévia para o site oficial

Enquanto algum item abaixo estiver aberto, o site fica em **prévia**: com `noindex` e sem domínio próprio.

## Conteúdo
- [ ] Trocar **todas** as imagens `public/img/i-*.webp` por fotos da QualiBlocos (pátio, produtos, máquina, carga, fachada)
- [ ] Confirmar o comprimento dos blocos (39 cm) com a fábrica
- [ ] Conferir CNPJ e CEP no comprovante de inscrição da Receita
- [ ] Preencher em `app.js` (`INFO`): `horario`, `resposta`, `pagamento`, `cidades` (com prazo), `frete`, `carregamento`
- [ ] Peso e resistência na ficha técnica (`FICHA`), só com dado validado ou laudo
- [ ] Modelos de cobogó com medidas
- [ ] Remover as etiquetas "validar" que já foram confirmadas (`<span class="val">`)
- [ ] Revisar a Política de Privacidade (hospedagem: Vercel; ferramentas de estatística, se houver)

## Saída da prévia (técnico)
- [ ] `public/index.html`: apagar `<meta name="robots" content="noindex, nofollow">` e o aviso `<div class="pv">`
- [ ] `vercel.json`: remover o cabeçalho `X-Robots-Tag: noindex`
- [ ] `public/robots.txt`: trocar por
  ```
  User-agent: *
  Allow: /
  Sitemap: https://DOMINIO/sitemap.xml
  ```
- [ ] Trocar `qualiblocos.vercel.app` pelo domínio final em `canonical`, `og:url` e `og:image` (`index.html`)
- [ ] Criar `sitemap.xml` com os endereços das páginas e JSON-LD `LocalBusiness`
- [ ] Domínio: Vercel → Project → Settings → Domains → adicionar; no registro.br, apontar o DNS conforme a Vercel indicar
- [ ] Perfil da Empresa no Google com o mesmo endereço e telefone do site

## QA antes de cada publicação
Testar em 360, 390, 430, 768, 1024, 1280, 1366, 1440 e 1920 px:
- [ ] Sem rolagem lateral
- [ ] Menu do celular abre e fecha
- [ ] Calculadora → orçamento
- [ ] Orçamento → WhatsApp com a mensagem completa
- [ ] Proposta de empresa (3 etapas) → WhatsApp
- [ ] Checagem de entrega por CEP
- [ ] Console do navegador sem erros
