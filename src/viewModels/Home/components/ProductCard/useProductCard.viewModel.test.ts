import { ProductInterface } from "@/shared/interface/product"
import { useProductCardViewModel } from "./useProductCard.viewModel"

const format = (product: Pick<ProductInterface, "name" | "averageRating">) =>
    useProductCardViewModel({ product: product as ProductInterface })

describe("useProductCardViewModel", () => {
    it.each([
        ["curto", "Mouse sem fio"],
        ["de 17 letras", "Teclado sem fio X"],
        ["no limite de 22 letras", "Teclado mecânico preto"],
    ])("mantém inteiro o nome %s", (_, name) => {
        expect(format({ name, averageRating: 4 }).displayName).toBe(name)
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
