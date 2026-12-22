# Phone Store

Loja de celulares com aparelhos em 3D e um painel para gerenciar a página inteira.

Nuxt 4, PrimeVue 4, PrimeIcons, Three.js, Prisma 7 e PostgreSQL.

## Rodar na sua máquina

Precisa de Node 22.12 ou mais novo e pnpm (`corepack enable`).

```sh
pnpm install
cp .env.example .env    # preencha NUXT_APP_SECRET, ADMIN_EMAIL e ADMIN_PASSWORD
pnpm db:local           # PostgreSQL sem Docker; deixe aberto. Com Docker: docker compose up -d
pnpm db:deploy          # cria as tabelas
pnpm db:seed            # conteúdo de exemplo e o primeiro admin
pnpm dev                # http://localhost:3000
```

O painel fica em `/admin`. O seed só preenche o que está vazio e pode ser repetido.

## O que o painel controla

| Tela | O que muda |
| --- | --- |
| Página inicial | Seções: criar, ordenar, ocultar, apagar e editar com prévia ao vivo |
| Celulares | Preço, estoque, fotos, cores, capacidades, ficha técnica e modelo 3D |
| Posts | Blog em Markdown, com rascunho |
| Imagens | Biblioteca usada em todas as telas |
| Pedidos | Situação de cada pedido; cancelar devolve o estoque |
| Loja e menus | Nome, logo, aviso, menu, rodapé, contato e redes |

Os textos da loja têm português e inglês. Sem inglês, aparece o português.

## Modelo 3D

`app/three/phone.ts` desenha o aparelho por código, a partir da cor, do tipo de câmera e da imagem de tela cadastrados. Um celular novo ganha 3D sem precisar de arquivo de modelo. Sem WebGL, a loja mostra a foto.

## Login com Google

Opcional. Preencha `NUXT_OAUTH_GOOGLE_CLIENT_ID` e `NUXT_OAUTH_GOOGLE_CLIENT_SECRET`, e autorize `<endereço da loja>/auth/google` no Google Cloud. E-mails em `NUXT_ADMIN_EMAILS` entram como admin.

## Produção

```sh
pnpm build
pnpm db:deploy
node .output/server/index.mjs    # com as variáveis do .env no ambiente
```

As imagens enviadas ficam em `NUXT_UPLOAD_DIR`: aponte para um disco persistente e inclua no backup. O carrinho registra o pedido, mas não cobra; não há meio de pagamento integrado.

## Verificações

```sh
pnpm typecheck
pnpm test
```
