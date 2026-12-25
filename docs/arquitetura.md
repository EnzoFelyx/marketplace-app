# Arquitetura do Marketplace

O detalhe por trás do [README](../README.md): cada decisão com o código correspondente.

**Português** · [English](architecture.md)

## Decisões Técnicas

### Por que MVVM

O ecossistema React Native não empurra nenhuma arquitetura em particular, e o resultado comum é a tela virar um arquivo de 400 linhas misturando JSX, requisição, estado e formatação. Aqui cada tela é uma tríade: um container, uma View sem lógica e um ViewModel que concentra tudo o mais.

O que sustenta o padrão não é disciplina, é o compilador: a View é tipada como `FC<ReturnType<typeof useXViewModel>>`, então qualquer campo adicionado ou removido do ViewModel quebra a build da View. A convenção deixa de depender de revisão de código.

O efeito prático é que a View não importa Zustand, React Query nem Axios — ela recebe dados prontos e funções. Trocar a origem dos dados não toca em uma linha de JSX, e a lógica fica isolada em hooks puros, testáveis sem renderizar árvore.

### Por que Zustand *e* React Query

São dois problemas diferentes que costumam ser tratados como um só. **Estado de cliente** é o que o app é dono: sessão, carrinho, filtros selecionados, qual modal está aberto. **Estado de servidor** é uma cópia local de um dado que pertence à API: produtos, pedidos, comentários.

Estado de servidor traz consigo cache, invalidação, revalidação, paginação e estados de carregando/erro/refetch. Guardar produto numa store manual significaria reimplementar tudo isso à mão — e é exatamente o que o React Query já resolve. Já sessão e carrinho não têm nada disso: precisam de leitura síncrona, escrita simples e persistência local, que é onde o Zustand é imbatível em cerimônia.

A fronteira entre os dois fica explícita nas mutations de autenticação, onde a resposta do servidor é entregue à store persistida.

### Regra de negócio fora da store

O `cart-store` guarda estado e delega os cálculos para o [cart.service.ts](../src/shared/services/cart.service.ts), que é um conjunto de funções puras recebendo lista e devolvendo lista. A store fica magra e a regra de carrinho é verificável sem instanciar nada.

### Animação fora da thread de JavaScript

Animação controlada por estado do React compete com o trabalho do JS e engasga sob carga. Com Reanimated, o valor animado vive na UI thread e continua fluido mesmo com a lista renderizando. Coerente com o MVVM, o `animatedStyle` nasce no ViewModel — a View apenas o aplica.

### Um trade-off assumido

Modal e BottomSheet são globais controlados por store: qualquer ViewModel abre qualquer conteúdo sem prop drilling e sem estado local. O preço é perder a tipagem das props desse conteúdo, já que o que trafega é `ReactNode`. Para o tamanho deste app a troca compensou, mas num projeto maior eu tiparia os conteúdos possíveis por união discriminada em vez de aceitar qualquer nó.

## Arquitetura em Detalhe

### A tríade MVVM

Toda tela em `src/viewModels/` segue a mesma divisão. A pasta `src/app/` fica reservada ao roteamento.

| Arquivo | Papel |
|---------|-------|
| `index.tsx` | Container — instancia o ViewModel e repassa o retorno para a View |
| `*.view.tsx` | View pura — só JSX e classes NativeWind |
| `use*.viewModel.ts` | ViewModel — estado, queries, stores, handlers e formatação |

```tsx
// src/viewModels/Home/components/ProductCard/index.tsx
export const ProductCard: FC<Props> = (props) => {
    const viewModel = useProductCardViewModel(props)

    return <ProductCardView {...viewModel} />
}
```

```ts
// src/viewModels/Home/components/ProductCard/useProductCard.viewModel.ts
export const useProductCardViewModel = ({ product }: Props) => {

    const displayName = formatProductName(product.name)
    const formatRating = product.averageRating.toFixed(1).replace(".", ",")

    return { product, displayName, formatRating }
}
```

```tsx
// src/viewModels/Home/components/ProductCard/ProductCard.view.tsx
export const ProductCardView: FC<ReturnType<typeof useProductCardViewModel>> = ({
    product, displayName, formatRating
}) => { /* só apresentação */ }
```

As rotas do Expo Router são cascas que montam a dupla — inclusive quando há parâmetro:

```tsx
// src/app/(private)/product/[id].tsx
export default function Product() {
    const { id } = useLocalSearchParams<{ id: string }>()
    const viewModel = useProductViewModel(Number(id))

    return <ProductView {...viewModel} />
}
```

O padrão vale também para componentes compartilhados com lógica própria, como `PriceText` (formatação de moeda) e `Input` (visibilidade de senha e foco).

### Scroll infinito com filtros na queryKey

```ts
// src/shared/queries/product/use-product-infinite.query.ts
const { data, /* ... */ } = useInfiniteQuery({
    queryFn: async ({ pageParam }) => getProducts({
        pagination: { page: pageParam, perPage: 10 },
        filters: {
            categoryIds: filters?.selectedCategories ?? [],
            maxValue: filters?.valueMax ?? undefined,
            minValue: filters?.valueMin ?? undefined,
            searchText: filters?.searchText ?? undefined
        }
    }),
    getNextPageParam: (lastPage) =>
        lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    initialPageParam: 1,
    queryKey: ["products", filters],
    staleTime: 1000 * 60 * 1,
})

const products = data?.pages.flatMap((page) => page.data)
```

Como `filters` faz parte da `queryKey`, mudar a busca ou um filtro cria uma nova entrada de cache automaticamente — e voltar ao filtro anterior reaproveita o que já foi baixado, sem nova requisição. O `flatMap` sobre `data.pages` entrega uma lista plana para a `FlatList`.

### Os três pilares juntos

O ViewModel da Home combina estado de cliente, debounce e query infinita, e devolve apenas props prontas:

```ts
// src/viewModels/Home/useHome.viewModel.ts
export const useHomeViewModel = () => {
    const { appliedFilterState } = useFilterStore()          // Zustand
    const [searchInputText, setSearchInputText] = useState("")
    const currentSearchText = useDebounce(searchInputText)   // hook compartilhado

    const { products, fetchNextPage, hasNextPage, isFetchingNextPage,
            isLoading, isRefetching, refetch } = useProductInfiniteQuery({
        filters: { ...appliedFilterState, searchText: currentSearchText }
    })                                                       // React Query

    const isInitialLoading = isLoading && !isRefetching

    return { products, handleEndReached, handleRefresh, isInitialLoading, /* ... */ }
}
```

### Cartão de crédito com flip 3D

O card vira quando o usuário foca o campo CVV e volta ao sair. O ViewModel deriva o gatilho de um único booleano (`isFlipped = focusedField === "cvv"`) e devolve os dois estilos animados:

```ts
// src/viewModels/Cart/components/CardBottomSheet/components/CreditCard/useCreditCard.viewModel.ts
const flipValue = useSharedValue(0)

const frontAnimatedStyle = useAnimatedStyle(() => {
    const rotateValue = interpolate(flipValue.value, [0, 1], [0, 180])
    return { transform: [{ rotateY: `${rotateValue}deg` }] }
})

const backAnimatedStyle = useAnimatedStyle(() => {
    const rotateValue = interpolate(flipValue.value, [0, 1], [180, 360])
    return { transform: [{ rotateY: `${rotateValue}deg` }] }
})

useEffect(() => {
    flipValue.value = withTiming(isFlipped ? 1 : 0, { duration: 600 })
}, [isFlipped])
```

As duas faces são `Animated.View` sobrepostas em `position: "absolute"` com `backfaceVisibility: "hidden"`, girando em faixas defasadas de 180° a partir do mesmo shared value — daí a ilusão de um único cartão girando no eixo Y. Frente e verso são preenchidos em tempo real pelo `watch()` do react-hook-form, e o campo em foco ganha destaque enquanto o usuário digita.

### Skeleton loading

```ts
// src/shared/hooks/useSkeletonAnimation.ts
export const useSkeletonAnimation = (duration: number = 800) => {

    const pulseValue = useSharedValue(0.4)

    const animatedStyle = useAnimatedStyle(() => ({ opacity: pulseValue.value }))

    useEffect(() => {
        pulseValue.value = withRepeat(
            withTiming(1, { duration, easing: Easing.inOut(Easing.ease) }),
            -1,
            true
        )
    }, [duration])

    return animatedStyle
}
```

O hook alimenta um componente `Skeleton` genérico que anima qualquer conteúdo passado como filho. O `ProductCardSkeleton` só descreve a silhueta do card, e a Home troca a lista pelo grid de placeholders enquanto carrega:

```tsx
// src/viewModels/Home/Home.view.tsx
ListEmptyComponent={isInitialLoading ? <ProductCardSkeletonList /> : null}
```

Como `isInitialLoading` é `isLoading && !isRefetching`, o skeleton aparece só na primeira carga — o pull-to-refresh usa o `RefreshControl` nativo e mantém a lista visível.

<details>
<summary><b>Sessão persistida e proteção de rotas</b></summary>

```ts
// src/shared/store/user-store.ts
export const useUserStore = create<UserStore>()(persist((set) => ({
    user: null,
    token: null,
    refreshToken: null,

    logout: () => set({ user: null, token: null, refreshToken: null }),
    setSession: (sessionData) => set({ ...sessionData }),
    updateTokens: (updateTokensData) => set({ ...updateTokensData }),
    updatedUser: (updatedUserData) =>
        set((state) => ({
            user: state.user ? { ...state.user, ...updatedUserData } : null
        }))
}), {
    name: "marketplace-auth",
    storage: createJSONStorage(() => AsyncStorage),
}))
```

Com a sessão persistida, proteger uma rota é ler a store no layout do grupo:

```tsx
// src/app/(private)/_layout.tsx
const { user, token } = useUserStore()

if (!user || !token) {
    return <Redirect href={"/(public)/login"} />
}
```

</details>

<details>
<summary><b>Acesso à store fora do React</b></summary>

O interceptor do Axios não é componente, mas precisa derrubar a sessão quando o refresh token falha. O Zustand expõe `getState()` para isso:

```ts
// src/shared/api/marketplace.ts
private async handleUnauthorized() {
    const { logout } = useUserStore.getState()

    delete this.instance.defaults.headers.common["Authorization"]
    logout()
}
```

O mesmo interceptor renova o token expirado e repete a requisição original de forma transparente para as telas.

</details>

<details>
<summary><b>Store magra: cálculo no service</b></summary>

```ts
// src/shared/store/cart-store.ts
addProduct: (newProduct) => set((state) =>
    cartService.addProductToCart(state.products, newProduct)
),
updateQuantity: ({ productId, quantity }) => set((state) =>
    cartService.updateProductQuantity({ productId, productList: state.products, quantity })
),
```

</details>

<details>
<summary><b>Filtros: rascunho separado do aplicado</b></summary>

O `use-filter-store` mantém dois estados: o que o usuário está mexendo no bottom sheet (`FilterState`) e o que de fato foi aplicado à listagem (`appliedFilterState`). Só o segundo entra na `queryKey`, então arrastar um slider não dispara requisição — a busca só acontece quando o usuário confirma.

</details>

<details>
<summary><b>Modal e BottomSheet globais</b></summary>

Ambos são renderizados uma única vez na árvore (`src/app/_layout.tsx` e `src/app/(private)/_layout.tsx`) e recebem conteúdo por store:

```ts
// src/viewModels/Cart/useCart.viewModel.ts
const { open: openCard } = useBottomSheetStore()

const openCartBottomSheet = () => {
    openCard({
        content: createElement(CardBottomSheet),
        config: { snapPoints: ["83%", "90%"] }
    })
}
```

</details>

<details>
<summary><b>Invalidação de cache e ponte com o Zustand</b></summary>

Finalizar um pedido invalida a listagem de pedidos, que se refaz sozinha ao entrar na aba:

```ts
// src/shared/queries/orders/use-submit-orders.mutation.ts
const mutation = useMutation({
    mutationFn: submitOrder,
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["user-orders"] })
    },
    onError: (error) => Toast.error(error.message ?? "Falha ao realizar pedido", "top")
})
```

E as mutations de autenticação são a fronteira entre React Query e Zustand — a resposta do servidor entra na store persistida:

```ts
// src/shared/queries/auth/use-login.mutation.ts
const mutation = useMutation({
    mutationFn: (userData: LoginHTTPParams) => authService.login(userData),
    onSuccess: (response) => setSession(response),
    onError: (error) => Toast.error(error.message ?? "Senha inválida", "top")
})
```

</details>

<details>
<summary><b>Hooks compartilhados e estilo</b></summary>

| Hook | Descrição |
|------|-----------|
| `useDebounce` | Atrasa a propagação de um valor (usado na busca) |
| `useImage` | Orquestra a escolha entre câmera e galeria |
| `useCamera` / `useGallery` | Captura e seleção de imagem com `expo-image-picker` |
| `useModal` | Atalhos para modais de seleção e sucesso |
| `useSkeletonAnimation` | Animação de pulso dos skeletons |

Os estilos usam NativeWind. A paleta fica em [colors.ts](../src/styles/colors.ts) e é importada pelo `tailwind.config.js`, mantendo uma fonte única de verdade tanto para as classes utilitárias quanto para as props nativas que exigem cor em JavaScript (ícones, `RefreshControl`, tab bar). As variantes de `Button` e `Input` usam `tailwind-variants`, e o alias `@/*` aponta para `src/`.

</details>
