# Marketplace

A React Native shopping app that covers the whole cycle: catalog, product, cart, card payment, and orders.

[Português](README.md) · **English**

**[Try the app in the browser](https://enzofelyx-dev.vercel.app/demos/marketplace)** · [Video](https://youtu.be/aeXJ4LkxXUM) · [Case study](https://enzofelyx-dev.vercel.app/apps/marketplace-app)

[![CI](https://github.com/EnzoFelyx/marketplace-app/actions/workflows/ci.yml/badge.svg)](https://github.com/EnzoFelyx/marketplace-app/actions/workflows/ci.yml)
![React Native](https://img.shields.io/badge/React_Native-20232A?logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo-000020?logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![React Query](https://img.shields.io/badge/React_Query-FF4154?logo=reactquery&logoColor=white)

| Catalog with filters | A card that flips on the CVV |
|:---:|:---:|
| <img src="docs/screenshots/catalogo.png" width="260" alt="Catalog with search, filters, and a product grid"> | <img src="docs/screenshots/cartao-cvv.gif" width="260" alt="Credit card flipping in 3D when the CVV field is focused"> |

> **Status:** finished. It is a portfolio project based on a Rocketseat challenge. The browser version is a demo with no server: the data stays in your browser, and no payment is real. The interface is in Portuguese.

## What it does

- **Catalog:** infinite scroll, search, and filters by category and price range.
- **Reviews:** average rating, paginated comments, and your own review, which you can edit.
- **Saved cart:** it stays on the device after you close the app.
- **Card payment:** the preview fills in as you type and flips in 3D on the CVV field.
- **Orders:** the history updates by itself after a purchase.
- **Account:** sign-up, login, and a profile with a photo from the camera or gallery. The session renews without interrupting you.

| Product | Reviews | Cart | Orders |
|:---:|:---:|:---:|:---:|
| <img src="docs/screenshots/produto.png" width="180" alt="Product details with price and rating"> | <img src="docs/screenshots/avaliacoes.png" width="180" alt="Other people's reviews of the product"> | <img src="docs/screenshots/carrinho.png" width="180" alt="Cart with two products and the total"> | <img src="docs/screenshots/pedidos.png" width="180" alt="Order history"> |

## Technical decisions

### MVVM enforced by the compiler

Each screen has a container, a View with no logic, and a ViewModel. The View is typed by the ViewModel's return value, so any mismatch breaks the build.

**The trade-off:** the usual path is a single screen file with JSX, requests, and state together. This means more files per screen; in return, changing the data source doesn't touch the JSX.

### Zustand for the app, React Query for the server

Session, cart, and filters belong to the app and live in Zustand. Products, orders, and comments are copies of what is in the API and live in React Query, with caching, pagination, and revalidation.

**The trade-off:** keeping products in a manual store would mean rebuilding all of that by hand. The cost is maintaining two libraries and a clear boundary between them.

### Filters with a draft

The filter sheet keeps what you are changing apart from what was applied. Only the applied state enters the query key, so dragging the price doesn't send a request.

**The trade-off:** two states mean more code than one. In return, the list only changes when the person confirms.

### A token renewed without anyone noticing

The Axios interceptor renews the expired token and repeats the original request. If the renewal fails, the session ends.

**The trade-off:** several requests can expire together. So they all wait for the same renewal, instead of each one asking for its own.

### A global modal and sheet

Any ViewModel opens any content, without passing props from screen to screen.

**The trade-off:** that content loses the typing of its props. In a larger project, I would type the possible contents.

The code for each decision, the card flip, the skeletons, and the protected routes are in [docs/architecture.md](docs/architecture.md).

## Quality

- **Tests** for the cart rules and store, for price, phone, rating, and card formatting, and for the catalog filter flow, mocking only the API boundary.
- **CI on every push:** types and tests.

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/en/) 22 and [Yarn](https://yarnpkg.com/)
- [Android Studio](https://developer.android.com/studio) or [Xcode](https://developer.apple.com/xcode/) (iOS on macOS only)
- Rocketseat's [challenge backend](https://github.com/rocketseat-education/marketplace-backend), running on port `3001`

To just see the app working, `yarn web` opens the browser demo, with no backend.

### Installation

```bash
git clone https://github.com/EnzoFelyx/marketplace-app.git
cd marketplace-app
yarn
cp .env.example .env.local
```

`.env.local` sets the API address, which is required:

```bash
EXPO_PUBLIC_API_URL=http://localhost:3001   # on a physical phone, replace localhost with your computer's IP
```

### Running

```bash
yarn ios         # generates the native project and runs on iOS
yarn android     # the same, on Android
yarn start       # development server (with the app already installed)
yarn web         # browser demo, no API needed
yarn test        # tests
yarn typecheck   # type check
yarn build:demo  # web version used in the portfolio
```

<details>
<summary><b>How the web version works without a server</b></summary>

The same app runs in the browser with React Native Web, only as a demo.

- **No server:** an Axios adapter ([demoAdapter.ts](src/web/api/demoAdapter.ts)) answers with the same routes and shapes as the API. The interceptors, services, and React Query are the mobile ones.
- **Data:** the catalog and photos come from the challenge API repository. Account, cart, and orders stay in the browser; the password and the full card number are never stored.
- **Native parts** are swapped only on the web, in `.web.ts` files and `src/web/`, wired in `metro.config.js`.

</details>

## Stack and structure

| Technology | Role in the project |
|---|---|
| React Native, Expo, and TypeScript | App foundation |
| Expo Router | File-based routes, public and private |
| Zustand | App state: session, cart, filters, and UI |
| TanStack React Query | Server state: caching, revalidation, and pagination |
| Axios | API calls, with token renewal |
| Reanimated | Animations on the UI thread |
| NativeWind and tailwind-variants | Styling and component variants |
| React Hook Form and Yup | Forms and validation |
| Jest and Testing Library | Tests |

```
src/
├── app/            # Expo Router routes: (public) and (private) groups, tabs, and layouts
├── viewModels/     # Screens in MVVM: Home, Product, Cart, Orders, Profile, Login, Register
├── components/     # Reusable components: Button, Input, Modal, BottomSheet, Skeleton…
├── shared/         # API client, queries, pure rules, stores, hooks, and types
├── web/            # What changes only in the browser demo
└── styles/         # Palette and global CSS
```

## Known limits

- The app depends on the challenge backend, which runs on your machine. Without it, only the web version works.
- The content of the global modal and sheet is not typed.
- The tests don't cover the account and order screens.
- There is no APK to download.

## Next steps

These are long-term goals: this is a demo project, and this is where I would take it.

- **AI shopper:** you ask for "a home office for up to R$ 2,000", and an agent searches the catalog, compares the reviews, and fills the cart. You just confirm.
- **The product in your space:** see the item at real size in your living room, with augmented reality, before buying.
- **Live group shopping:** a shared cart where friends vote on the items and each one pays their share.

## Credits

Based on a [Rocketseat](https://www.rocketseat.com.br/) challenge. Rocketseat also maintains the API, the catalog, and the product photos.

## License

[MIT](LICENSE) © Enzo Felix

## Author

**Enzo Felix**, software engineer focused on AI

[Portfolio](https://enzofelyx-dev.vercel.app) · [GitHub](https://github.com/EnzoFelyx) · [LinkedIn](https://www.linkedin.com/in/enzofelyx/) · [enzofelyx@gmail.com](mailto:enzofelyx@gmail.com)
