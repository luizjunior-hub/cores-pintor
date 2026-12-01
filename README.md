# Cores do Pintor · Grupo Chiquinho

App web (PWA) para pintores consultarem as 339 cores prontas Suvinil, Martins e Futura do catálogo do site, montarem a lista da obra e mandarem o pedido pelo WhatsApp (16) 99399-6352.

- Instala no celular pelo navegador ("Adicionar à tela inicial") e funciona sem internet.
- Lista da obra e comparação ficam salvas no próprio celular (nada é enviado a servidor).
- Cores na tela são aproximadas: conferir no leque da loja.

## Arquivos
- `index.html` – telas e estilo
- `app.js` – busca, lista, comparação, WhatsApp
- `cores.js` – dados das cores (mesmos do catálogo do site)
- `sw.js` – modo offline
- `manifest.webmanifest`, `icons/` – instalação

## Atualizar cores
Edite `cores.js` e envie (`git add . && git commit -m "..." && git push`). Com internet, os celulares pegam a versão nova sozinhos.
