import { ProductInterface } from "@/shared/interface/product"
import { useProductCardViewModel } from "./useProductCard.viewModel"

const format = (product: Pick<ProductInterface, "name" | "averageRating">) =>
    useProductCardViewModel({ product: product as ProductInterface })

describe("useProductCardViewModel", () => {
    it("mantém nomes curtos inteiros", () => {
        expect(format({ name: "Mouse sem fio", averageRating: 4 }).displayName).toBe("Mouse sem fio")
    })

    it("corta nomes longos com reticências", () => {
        expect(format({ name: "Teclado mecânico retroiluminado", averageRating: 4 }).displayName)
            .toBe("Teclado mecânico retro...")
    })

    it.each([
        [4, "4,0"],
        [4.26, "4,3"],
    ])("mostra a nota %p com uma casa e vírgula", (averageRating, expected) => {
        expect(format({ name: "Mouse", averageRating }).formatRating).toBe(expected)
    })
})
