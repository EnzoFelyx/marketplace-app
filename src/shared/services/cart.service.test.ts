import { CartProduct } from "../store/cart-store"
import { cartService } from "./cart.service"

const keyboard: CartProduct = { id: 1, name: "Teclado", price: "199.90", quantity: 2 }
const mouse: CartProduct = { id: 2, name: "Mouse", price: "50.00", quantity: 1 }

describe("cartService", () => {
    describe("addProductToCart", () => {
        it("adiciona um produto novo com quantidade 1", () => {
            const { quantity, ...newMouse } = mouse

            const { products, total } = cartService.addProductToCart([keyboard], newMouse)

            expect(products).toEqual([keyboard, { ...newMouse, quantity: 1 }])
            expect(total).toBeCloseTo(449.8)
        })

        it("soma 1 à quantidade quando o produto já está no carrinho", () => {
            const { products, total } = cartService.addProductToCart([keyboard, mouse], keyboard)

            expect(products).toEqual([{ ...keyboard, quantity: 3 }, mouse])
            expect(total).toBeCloseTo(649.7)
        })

        it("não altera a lista recebida", () => {
            const productList = [keyboard]

            cartService.addProductToCart(productList, keyboard)

            expect(productList).toEqual([{ id: 1, name: "Teclado", price: "199.90", quantity: 2 }])
        })
    })

    describe("removeProductFromList", () => {
        it("remove só o produto pedido e recalcula o total", () => {
            expect(cartService.removeProductFromList([keyboard, mouse], keyboard.id)).toEqual({
                products: [mouse],
                total: 50,
            })
        })

        it("mantém o carrinho quando o produto não existe", () => {
            expect(cartService.removeProductFromList([mouse], 99)).toEqual({ products: [mouse], total: 50 })
        })
    })

    describe("updateProductQuantity", () => {
        it("troca a quantidade só do produto pedido", () => {
            const { products, total } = cartService.updateProductQuantity({
                productId: mouse.id,
                productList: [keyboard, mouse],
                quantity: 4,
            })

            expect(products).toEqual([keyboard, { ...mouse, quantity: 4 }])
            expect(total).toBeCloseTo(599.8)
        })

        it.each([0, -1])("remove o produto quando a quantidade vira %i", (quantity) => {
            expect(
                cartService.updateProductQuantity({
                    productId: mouse.id,
                    productList: [mouse],
                    quantity,
                })
            ).toEqual({ products: [], total: 0 })
        })
    })

    it("soma as unidades de todos os produtos", () => {
        expect(cartService.getItemCount([keyboard, mouse])).toBe(3)
        expect(cartService.getItemCount([])).toBe(0)
    })

    it("devolve total zero para o carrinho vazio", () => {
        expect(cartService.calculateTotal([])).toBe(0)
    })
})
