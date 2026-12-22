import { useGetProductCategoriesQuery } from "@/shared/queries/product/use-get-product-categories"
import { useBottomSheetStore } from "@/shared/store/bottomsheet-store"
import { useFilterStore } from "@/shared/store/use-filter-store"

// Campo vazio ou inválido significa "sem limite"; Number("") viraria um limite de R$ 0.
const parsePrice = (text: string) => {
    const normalized = text.trim().replace(",", ".")
    const price = Number(normalized)

    return normalized === "" || Number.isNaN(price) ? null : price
}

export const useFilterViewModel = () => {

    const {
        data: productsCategory,
        isLoading,
    } = useGetProductCategoriesQuery()

    const {
        updateFilter,
        FilterState,
        applieFilter,
        appliedFilterState,
        resetFilter
    } = useFilterStore()

    const { close } = useBottomSheetStore()

    const handleValueMaxChange = (text: string) => {
        updateFilter({ key: "valueMax", value: parsePrice(text) })
    }

    const handleValueMinChange = (text: string) => {
        updateFilter({ key: "valueMin", value: parsePrice(text) })
    }

    const handleCategoryToggle = (categoryId: number) => {
        const categoryAlreadyInArray = FilterState.selectedCategories.includes(categoryId)

        if (categoryAlreadyInArray) {
            updateFilter({
                key: "selectedCategories",
                value: FilterState.selectedCategories.filter((id) => id !== categoryId),
            })
        } else {
            updateFilter({
                key: "selectedCategories",
                value: [...FilterState.selectedCategories, categoryId]
            })
        }
    }

    const handleApplyFilters = () => {
        applieFilter()
        close()
    }

    const handleResetFilter = () => {
        close()
        resetFilter()
    }

    return {
        productsCategory,
        isLoading,
        handleCategoryToggle,
        handleValueMaxChange,
        handleValueMinChange,
        selectedCategories: FilterState.selectedCategories,
        handleApplyFilters,
        handleResetFilter,
        closeModal: close
    }
}