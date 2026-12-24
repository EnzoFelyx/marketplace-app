import axios from "axios"
import { demoAdapter } from "./demoAdapter"
import { demoSession } from "./demoState"

const storage = new Map<string, string>()

const api = axios.create({ adapter: demoAdapter })

const authenticate = (token: string) => {
    api.defaults.headers.common.Authorization = `Bearer ${token}`
}

const searchProducts = async (filters = {}, page = 1) => {
    const { data } = await api.post("/products", { pagination: { page, perPage: 10 }, filters })
    return data
}

describe("API da demonstração", () => {
    beforeAll(() => {
        Object.defineProperty(globalThis, "localStorage", {
            configurable: true,
            value: {
                getItem: (key: string) => storage.get(key) ?? null,
                setItem: (key: string, value: string) => storage.set(key, value),
            },
        })
    })

    beforeEach(() => {
        storage.clear()
        authenticate(demoSession.token)
    })

    it("pagina o catálogo sem repetir produto", async () => {
        const first = await searchProducts()
        const last = await searchProducts({}, first.totalPages)

        expect(first.data).toHaveLength(10)
        expect(last.page).toBe(first.totalPages)
        const firstIds = first.data.map(({ id }: { id: number }) => id)
        expect(last.data.some(({ id }: { id: number }) => firstIds.includes(id))).toBe(false)
    })

    it("combina busca sem acento, categoria e faixa de preço", async () => {
        const bySearch = await searchProducts({ searchText: "maquina de lavar" })
        expect(bySearch.data.map(({ name }: { name: string }) => name)).toEqual(["Máquina de Lavar Brastemp 12kg"])

        const furniture = 6
        const byFilter = await searchProducts({ categoryIds: [furniture], minValue: 500, maxValue: 1500 })
        expect(byFilter.data.map(({ value }: { value: string }) => value)).toEqual(["549.90", "1299.99"])
    })

    it("grava o pedido com o total e só o final do cartão", async () => {
        const { data: card } = await api.post("/credit-cards", {
            number: "4111111111111111", CVV: 123, expirationDate: "2029-12-31",
        })
        await api.post("/orders", { creditCardId: card.data.id, items: [{ productId: 26, quantity: 2 }] })

        const { data } = await api.get("/orders")
        expect(data.orders[0]).toMatchObject({
            productName: "Fone de Ouvido Bluetooth",
            totalPrice: 319.8,
            creditCard: { maskedNumber: "****-****-****-1111" },
        })
        expect([...storage.values()].join()).not.toContain("4111111111111111")
    })

    it("cria e edita a avaliação da pessoa, e a nota do produto acompanha", async () => {
        const diningTable = 10
        await api.post("/products/create/comments", { productId: diningTable, content: "Boa", rating: 2 })
        const { data: created } = await api.get(`/products/${diningTable}/user-comment`)
        await api.put(`/products/comments/${created.comment.id}`, { content: "Ótima", rating: 5 })

        const { data: product } = await api.get(`/products/${diningTable}`)
        expect(product).toMatchObject({ averageRating: 5, ratingCount: 1 })
    })

    it("cadastra uma conta nova, vazia, sem guardar a senha", async () => {
        const account = { name: "Ana Teste", email: "ana@exemplo.br", phone: "11988887777", password: "segredo1" }
        const { data: session } = await api.post("/auth/register", account)
        authenticate(session.token)

        const { data } = await api.get("/orders")
        expect(data.orders).toEqual([])
        expect([...storage.values()].join()).not.toContain(account.password)
        await expect(api.post("/auth/register", account)).rejects.toMatchObject({
            response: { status: 401, data: { message: "O E-mail já está cadastrado!" } },
        })
    })

    it("recusa quem não tem sessão", async () => {
        authenticate("outra")
        await expect(api.get("/orders")).rejects.toMatchObject({ response: { status: 401 } })
    })
})
