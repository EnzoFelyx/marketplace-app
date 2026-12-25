# Marketplace

App de compras em React Native que cobre o ciclo completo: catálogo, produto, carrinho, pagamento com cartão e pedidos.

**Português** · [English](README.en.md)

**[Testar o app no navegador](https://enzofelyx-dev.vercel.app/demos/marketplace)** · [Vídeo](https://youtu.be/aeXJ4LkxXUM) · [Estudo de caso](https://enzofelyx-dev.vercel.app/apps/marketplace-app)

[![CI](https://github.com/EnzoFelyx/marketplace-app/actions/workflows/ci.yml/badge.svg)](https://github.com/EnzoFelyx/marketplace-app/actions/workflows/ci.yml)
![React Native](https://img.shields.io/badge/React_Native-20232A?logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo-000020?logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![React Query](https://img.shields.io/badge/React_Query-FF4154?logo=reactquery&logoColor=white)

| Catálogo com filtros | Cartão que vira no CVV |
|:---:|:---:|
| <img src="docs/screenshots/catalogo.png" width="260" alt="Catálogo com busca, filtros e produtos em grade"> | <img src="docs/screenshots/cartao-cvv.gif" width="260" alt="Cartão de crédito girando em 3D quando o campo do CVV recebe foco"> |

> **Situação:** pronto. É um projeto de portfólio, feito a partir de um desafio da Rocketseat. A versão do navegador é uma demonstração, sem servidor: os dados ficam só no seu navegador, e nenhum pagamento é real.

## O que faz

- **Catálogo:** rolagem infinita, busca e filtros por categoria e faixa de preço.
- **Avaliações:** nota média, comentários paginados e a sua própria avaliação, que dá para editar.
- **Carrinho salvo:** continua no aparelho depois de fechar o app.
- **Pagamento com cartão:** a prévia é preenchida enquanto você digita e vira em 3D no campo do CVV.
- **Pedidos:** o histórico se atualiza sozinho depois da compra.
- **Conta:** cadastro, login e perfil com foto da câmera ou da galeria. A sessão se renova sem interromper o uso.

| Produto | Avaliações | Carrinho | Pedidos |
|:---:|:---:|:---:|:---:|
| <img src="docs/screenshots/produto.png" width="180" alt="Detalhes do produto com preço e nota"> | <img src="docs/screenshots/avaliacoes.png" width="180" alt="Avaliações de outras pessoas sobre o produto"> | <img src="docs/screenshots/carrinho.png" width="180" alt="Carrinho com dois produtos e o valor total"> | <img src="docs/screenshots/pedidos.png" width="180" alt="Histórico de pedidos"> |

## Decisões técnicas

### MVVM cobrado pelo compilador

Cada tela tem container, View sem lógica e ViewModel. A View é tipada pelo retorno do ViewModel, então qualquer descompasso quebra o build.

**O que pesou:** o caminho comum é uma tela só, com JSX, requisição e estado juntos. São mais arquivos por tela; em troca, mudar a origem dos dados não mexe no JSX.

### Zustand para o app, React Query para o servidor

Sessão, carrinho e filtros são do app e ficam no Zustand. Produtos, pedidos e comentários são cópias do que está na API e ficam no React Query, com cache, paginação e revalidação.

**O que pesou:** guardar produtos numa store manual obrigaria a refazer tudo isso à mão. O custo é manter duas bibliotecas e uma fronteira clara entre elas.

### Filtros com rascunho

A folha de filtros guarda o que você está mexendo separado do que foi aplicado. Só o aplicado entra na chave da consulta, então arrastar o preço não dispara requisição.

**O que pesou:** dois estados dão mais código que um. Em troca, a lista só muda quando a pessoa confirma.

### Token renovado sem a pessoa perceber

O interceptor do Axios renova o token expirado e repete a requisição original. Se a renovação falhar, a sessão é encerrada.

**O que pesou:** várias requisições podem expirar juntas. Por isso, todas esperam a mesma renovação, em vez de cada uma pedir a sua.

### Modal e folha globais

Qualquer ViewModel abre qualquer conteúdo, sem passar propriedades de tela em tela.

**O que pesou:** esse conteúdo perde a tipagem das propriedades. Num projeto maior, eu tiparia os conteúdos possíveis.

O código de cada decisão, o giro do cartão, os skeletons e as rotas protegidas estão em [docs/arquitetura.md](docs/arquitetura.md).

## Qualidade

- **Testes** das regras e da store do carrinho, da formatação de preço, telefone, nota e cartão, e do fluxo de filtros do catálogo, simulando só a fronteira com a API.
- **CI a cada push:** tipos e testes.

## Como rodar

### Pré-requisitos

- [Node.js](https://nodejs.org/en/) 22 e [Yarn](https://yarnpkg.com/)
- [Android Studio](https://developer.android.com/studio) ou [Xcode](https://developer.apple.com/xcode/) (iOS apenas em macOS)
- O [backend do desafio](https://github.com/rocketseat-education/marketplace-backend), da Rocketseat, rodando na porta `3001`

Para só ver o app funcionando, `yarn web` abre a demonstração no navegador, sem backend.

### Instalação

```bash
git clone https://github.com/EnzoFelyx/marketplace-app.git
cd marketplace-app
yarn
cp .env.example .env.local
```

O `.env.local` define o endereço da API, que é obrigatório:

```bash
EXPO_PUBLIC_API_URL=http://localhost:3001   # num celular físico, troque localhost pelo IP do computador
```

### Execução

```bash
yarn ios         # gera o projeto nativo e roda no iOS
yarn android     # o mesmo, no Android
yarn start       # servidor de desenvolvimento (com o app já instalado)
yarn web         # demonstração no navegador, sem API
yarn test        # testes
yarn typecheck   # checagem de tipos
yarn build:demo  # versão web usada no portfólio
```

<details>
<summary><b>Como a versão web funciona sem servidor</b></summary>

O mesmo app roda no navegador com React Native Web, só como demonstração.

- **Sem servidor:** um adapter do Axios ([demoAdapter.ts](src/web/api/demoAdapter.ts)) responde com as mesmas rotas e formatos da API. Interceptors, services e React Query são os do celular.
- **Dados:** o catálogo e as fotos vêm do repositório da API do desafio. Conta, carrinho e pedidos ficam só no navegador; a senha e o número completo do cartão nunca são guardados.
- **O que é nativo** troca de arquivo só na web, em `.web.ts` e em `src/web/`, ligado no `metro.config.js`.

</details>

## Stack e estrutura

| Tecnologia | Papel no projeto |
|---|---|
| React Native, Expo e TypeScript | Base do app |
| Expo Router | Rotas por arquivos, públicas e privadas |
| Zustand | Estado do app: sessão, carrinho, filtros e interface |
| TanStack React Query | Estado do servidor: cache, revalidação e paginação |
| Axios | Chamadas à API, com renovação de token |
| Reanimated | Animações na UI thread |
| NativeWind e tailwind-variants | Estilo e variantes dos componentes |
| React Hook Form e Yup | Formulários e validação |
| Jest e Testing Library | Testes |

```
src/
├── app/            # Rotas do Expo Router: grupos (public) e (private), tabs e layouts
├── viewModels/     # Telas em MVVM: Home, Product, Cart, Orders, Profile, Login, Register
├── components/     # Componentes reutilizáveis: Button, Input, Modal, BottomSheet, Skeleton…
├── shared/         # Cliente da API, queries, regras puras, stores, hooks e tipos
├── web/            # O que muda só na demonstração do navegador
└── styles/         # Paleta e CSS global
```

## Limites conhecidos

- O app depende do backend do desafio, que roda na sua máquina. Sem ele, só a versão web funciona.
- O conteúdo do modal e da folha globais não é tipado.
- Os testes não cobrem as telas de conta e de pedidos.
- Não há APK para baixar.

## Próximos passos

São objetivos de longo prazo: este é um projeto de demonstração, e é para cá que eu o levaria.

- **Comprador com IA:** a pessoa pede "monte um home office até R$ 2.000", e um agente busca no catálogo, compara as avaliações e monta o carrinho. Ela só confirma.
- **Produto no seu espaço:** ver o item em tamanho real na sala, com realidade aumentada, antes de comprar.
- **Compra em grupo ao vivo:** um carrinho compartilhado, em que os amigos votam nos itens e cada um paga a sua parte.

## Créditos

Feito a partir de um desafio da [Rocketseat](https://www.rocketseat.com.br/), que também mantém a API, o catálogo e as fotos dos produtos.

## Licença

[MIT](LICENSE) © Enzo Felix

## Autor

**Enzo Felix**, engenheiro de software com foco em IA

[Portfólio](https://enzofelyx-dev.vercel.app) · [GitHub](https://github.com/EnzoFelyx) · [LinkedIn](https://www.linkedin.com/in/enzofelyx/) · [enzofelyx@gmail.com](mailto:enzofelyx@gmail.com)
