import { CreditCard } from "@/shared/interface/credit.card"
import { UserInterface } from "@/shared/interface/user"
import { browserStorage } from "../browserStorage"

const STORAGE_KEY = "api"
const TOKEN_PREFIX = "demo-"
const DAY_IN_MS = 24 * 60 * 60 * 1000

export interface DemoReview {
    id: number
    productId: number
    content: string
    rating: number
    createdAt: string
}

export interface DemoOrder {
    id: number
    productId: number
    quantity: number
    totalPrice: number
    cardId: number
    createdAt: string
}

/** Só o final do cartão é guardado: a pessoa pode digitar um número de verdade. */
export type DemoCard = Pick<CreditCard, "id"> & { lastDigits: string; expirationDate: string }

/** A senha não é guardada, pelo mesmo motivo. */
export interface DemoAccount {
    user: UserInterface
    cards: DemoCard[]
    orders: DemoOrder[]
    reviews: DemoReview[]
    favorites: number[]
}

export interface DemoState {
    nextId: number
    accounts: DemoAccount[]
}

const demoUser: UserInterface = {
    id: "1",
    name: "Visitante",
    email: "visitante@exemplo.br",
    phone: "11999990000",
    avatarUrl: "",
    createdAt: "2026-01-05T12:00:00Z",
}

const daysAgo = (days: number) => new Date(Date.now() - days * DAY_IN_MS).toISOString()

/** Conta de demonstração com cartão e pedidos, para dar para comprar sem preencher nada. */
const createInitialState = (): DemoState => ({
    nextId: 100,
    accounts: [{
        user: demoUser,
        cards: [{ id: 1, lastDigits: "4242", expirationDate: "2030-12-31" }],
        orders: [
            { id: 2, productId: 26, quantity: 1, totalPrice: 159.9, cardId: 1, createdAt: daysAgo(6) },
            { id: 1, productId: 13, quantity: 3, totalPrice: 86.7, cardId: 1, createdAt: daysAgo(21) },
        ],
        reviews: [],
        favorites: [26],
    }],
})

export const tokenFor = ({ id }: UserInterface) => `${TOKEN_PREFIX}${id}`

export const demoSession = {
    user: demoUser,
    token: tokenFor(demoUser),
    refreshToken: tokenFor(demoUser),
}

export const loadDemoState = (): DemoState => {
    const saved = browserStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) as DemoState : createInitialState()
}

export const saveDemoState = (state: DemoState) => {
    browserStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}
