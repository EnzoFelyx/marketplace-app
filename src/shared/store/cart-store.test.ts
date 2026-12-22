import AsyncStorage from "@react-native-async-storage/async-storage"
import { useCartStore } from "./cart-store"

const mouse = { id: 2, name: "Mouse", price: "50.00" }

describe("useCartStore", () => {
    beforeEach(() => useCartStore.getState().clearCart())

    it("mantém produtos, total e contagem em sincronia a cada ação", () => {
        const { addProduct, updateQuantity, removeProduct, getItemCount } = useCartStore.getState()

        addProduct(mouse)
        addProduct(mouse)
        expect(useCartStore.getState()).toMatchObject({ products: [{ ...mouse, quantity: 2 }], total: 100 })

        updateQuantity({ productId: mouse.id, quantity: 5 })
        expect(getItemCount()).toBe(5)
        expect(useCartStore.getState().total).toBe(250)

        removeProduct(mouse.id)
        expect(useCartStore.getState()).toMatchObject({ products: [], total: 0 })
    })

    it("restaura o carrinho salvo no aparelho", async () => {
        const saved = { products: [{ ...mouse, quantity: 3 }], total: 150 }
        await AsyncStorage.setItem("marketplace-cart", JSON.stringify({ state: saved, version: 0 }))

        await useCartStore.persist.rehydrate()

        expect(useCartStore.getState()).toMatchObject(saved)
    })

    it("salva as mudanças no aparelho", async () => {
        useCartStore.getState().addProduct(mouse)

        const stored = await AsyncStorage.getItem("marketplace-cart")

        expect(JSON.parse(stored ?? "{}").state).toEqual({ products: [{ ...mouse, quantity: 1 }], total: 50 })
    })
})
