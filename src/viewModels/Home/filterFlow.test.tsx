import { getProducts, getProductsCategories } from "@/shared/services/product.service"
import { useFilterStore } from "@/shared/store/use-filter-store"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, renderHook, waitFor } from "@testing-library/react-native"
import { PropsWithChildren } from "react"
import { useFilterViewModel } from "./components/Filter/useFilter.viewModel"
import { useHomeViewModel } from "./useHome.viewModel"

// Único ponto simulado: a fronteira com a API.
jest.mock("@/shared/services/product.service", () => ({
    getProducts: jest.fn(),
    getProductsCategories: jest.fn(),
}))

const mockGetProducts = jest.mocked(getProducts)

const NO_FILTERS = { categoryIds: [], minValue: undefined, maxValue: undefined, searchText: "" }

const renderCatalog = async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } })
    const wrapper = ({ children }: PropsWithChildren) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )

    const { result } = await renderHook(
        () => ({ home: useHomeViewModel(), filter: useFilterViewModel() }),
        { wrapper }
    )
    await waitFor(() => expect(mockGetProducts).toHaveBeenCalledTimes(1))

    return result
}

describe("fluxo de filtros do catálogo", () => {
    beforeEach(() => {
        jest.clearAllMocks()
        useFilterStore.getState().resetFilter()
        mockGetProducts.mockResolvedValue({ data: [], page: 1, perPage: 10, total: 0, totalPages: 1 })
        jest.mocked(getProductsCategories).mockResolvedValue([])
    })

    it("abre o catálogo sem filtros", async () => {
        await renderCatalog()

        expect(mockGetProducts).toHaveBeenLastCalledWith({
            pagination: { page: 1, perPage: 10 },
            filters: NO_FILTERS,
        })
    })

    it("só busca de novo quando o usuário aplica o rascunho", async () => {
        const result = await renderCatalog()

        await act(async () => result.current.filter.handleValueMinChange("10"))
        await act(async () => result.current.filter.handleValueMaxChange("200"))
        await act(async () => result.current.filter.handleCategoryToggle(3))
        expect(result.current.filter.selectedCategories).toEqual([3])
        expect(mockGetProducts).toHaveBeenCalledTimes(1)

        await act(async () => result.current.filter.handleApplyFilters())

        await waitFor(() => expect(mockGetProducts).toHaveBeenCalledTimes(2))
        expect(mockGetProducts).toHaveBeenLastCalledWith({
            pagination: { page: 1, perPage: 10 },
            filters: { ...NO_FILTERS, categoryIds: [3], minValue: 10, maxValue: 200 },
        })
    })

    it.each([
        ["apagado", "", undefined],
        ["inválido", "abc", undefined],
        ["com vírgula", "49,90", 49.9],
    ])("trata o preço máximo %s", async (_, text, maxValue) => {
        const result = await renderCatalog()

        await act(async () => result.current.filter.handleCategoryToggle(3))
        await act(async () => result.current.filter.handleValueMaxChange("200"))
        await act(async () => result.current.filter.handleValueMaxChange(text))
        await act(async () => result.current.filter.handleApplyFilters())

        await waitFor(() => expect(mockGetProducts).toHaveBeenCalledTimes(2))
        expect(mockGetProducts).toHaveBeenLastCalledWith(
            expect.objectContaining({ filters: { ...NO_FILTERS, categoryIds: [3], maxValue } })
        )
    })

    it("marca e desmarca categorias", async () => {
        const result = await renderCatalog()

        await act(async () => result.current.filter.handleCategoryToggle(3))
        await act(async () => result.current.filter.handleCategoryToggle(5))
        await act(async () => result.current.filter.handleCategoryToggle(3))

        expect(result.current.filter.selectedCategories).toEqual([5])
    })

    it("limpa o rascunho e os filtros aplicados", async () => {
        const result = await renderCatalog()
        await act(async () => result.current.filter.handleCategoryToggle(3))
        await act(async () => result.current.filter.handleApplyFilters())

        await act(async () => result.current.filter.handleResetFilter())

        const { FilterState, appliedFilterState } = useFilterStore.getState()
        expect(FilterState.selectedCategories).toEqual([])
        expect(appliedFilterState.selectedCategories).toEqual([])
    })

    it("envia o texto da busca depois do debounce", async () => {
        const result = await renderCatalog()

        await act(async () => result.current.home.setSearchInputText("tênis"))
        expect(mockGetProducts).toHaveBeenCalledTimes(1)

        await waitFor(() => expect(mockGetProducts).toHaveBeenCalledTimes(2))
        expect(mockGetProducts).toHaveBeenLastCalledWith(
            expect.objectContaining({ filters: { ...NO_FILTERS, searchText: "tênis" } })
        )
    })
})
