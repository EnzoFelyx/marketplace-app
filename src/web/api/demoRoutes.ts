import { CreateCreditCardRequest } from "@/shared/interface/http/create-credit-card"
import { createCommentRequest } from "@/shared/interface/http/create-comment"
import { LoginHTTPParams } from "@/shared/interface/http/login"
import { CreateOrdersInterface } from "@/shared/interface/http/orders"
import { GetProductCommentsRequest } from "@/shared/interface/http/product-comment-request"
import { ProductRequest } from "@/shared/interface/http/product-request"
import { RegisterHTTPParams } from "@/shared/interface/http/register"
import { updateCommentRequest } from "@/shared/interface/http/update-comment"
import { updateProfileParams } from "@/shared/interface/http/update-profile"
import { UserInterface } from "@/shared/interface/user"
import { categories, paginate, productById, reviewsOf, searchProducts } from "./demoCatalog"
import { DemoAccount, DemoState, tokenFor } from "./demoState"
import { resizeAvatar } from "./resizeAvatar"

const LAST_DIGITS = 4

export class DemoApiError extends Error {
    constructor(readonly status: number, message: string) {
        super(message)
    }
}

interface PublicContext {
    state: DemoState
    /** Corpo do pedido, já lido do JSON (ou o FormData da foto). */
    body: unknown
    /** Número que vem no endereço, como o id em /products/7. */
    id: number
}

interface PrivateContext extends PublicContext {
    account: DemoAccount
}

type Route<Context> = [method: string, path: RegExp, handle: (context: Context) => unknown]

const now = () => new Date().toISOString()

const createAccount = (state: DemoState, data: Pick<UserInterface, "name" | "email" | "phone">) => {
    const user: UserInterface = {
        id: String(state.nextId++),
        name: data.name,
        email: data.email,
        phone: data.phone,
        avatarUrl: "",
        createdAt: now(),
    }
    const account: DemoAccount = { user, cards: [], orders: [], reviews: [], favorites: [] }
    state.accounts.push(account)
    return account
}

const findAccount = (state: DemoState, email: string) =>
    state.accounts.find(({ user }) => user.email.toLowerCase() === email.toLowerCase())

const sessionOf = ({ user }: DemoAccount) => ({ user, token: tokenFor(user), refreshToken: tokenFor(user) })

export const publicRoutes: Route<PublicContext>[] = [
    // Qualquer e-mail e senha entram: a pessoa não precisa descobrir a conta de demonstração.
    ["post", /^auth\/login$/, ({ state, body }) => {
        const { email } = body as LoginHTTPParams
        return sessionOf(findAccount(state, email) ?? createAccount(state, { name: "Visitante", email, phone: "" }))
    }],

    ["post", /^auth\/register$/, ({ state, body }) => {
        const { name, email, phone } = body as RegisterHTTPParams
        if (findAccount(state, email)) throw new DemoApiError(401, "O E-mail já está cadastrado!")
        return sessionOf(createAccount(state, { name, email, phone }))
    }],
]

export const privateRoutes: Route<PrivateContext>[] = [
    ["put", /^user$/, ({ account, body }) => {
        const { name, email, phone } = body as updateProfileParams
        account.user = { ...account.user, name, email, phone }
        return account.user
    }],

    ["post", /^user\/avatar$/, async ({ account, body }) => {
        const url = await resizeAvatar(String((body as FormData).get("avatar")))
        account.user = { ...account.user, avatarUrl: url }
        return { message: "Foto atualizada com sucesso!", filename: "avatar.jpeg", url }
    }],

    ["get", /^products\/categories$/, () => categories],

    ["post", /^products$/, ({ state, body }) => searchProducts(state, body as ProductRequest)],

    ["get", /^products\/(\d+)$/, ({ state, id }) => {
        const product = productById(state, id)
        if (!product) throw new DemoApiError(404, "Produto não encontrado")
        return product
    }],

    ["post", /^products\/comments$/, ({ state, body }) => {
        const { productId, pagination } = body as GetProductCommentsRequest
        const comments = reviewsOf(state, productId).map(({ author, rating, ...comment }) => ({
            ...comment,
            userId: String(author.id),
            user: { id: author.id, name: author.name, avatar: { url: author.avatarUrl }, rating: { value: rating } },
        }))
        return paginate(comments, pagination)
    }],

    ["post", /^products\/create\/comments$/, ({ state, account, body }) => {
        const { productId, content, rating } = body as createCommentRequest
        account.reviews.push({ id: state.nextId++, productId, content, rating, createdAt: now() })
        return { message: "Avaliação enviada com sucesso!", ratingApplied: true }
    }],

    ["get", /^products\/(\d+)\/user-comment$/, ({ account, id }) => {
        const review = account.reviews.find(({ productId }) => productId === id)
        if (!review) return { comment: null, rating: null }

        const { user } = account
        return {
            comment: {
                id: review.id,
                content: review.content,
                createdAt: review.createdAt,
                user: { id: Number(user.id), name: user.name },
            },
            rating: review.rating,
        }
    }],

    ["put", /^products\/comments\/(\d+)$/, ({ account, body, id }) => {
        const { content, rating } = body as updateCommentRequest
        const review = account.reviews.find((item) => item.id === id)
        if (!review) throw new DemoApiError(404, "Comentário não encontrado")

        Object.assign(review, { content, rating })
        return {
            message: "Avaliação atualizada com sucesso!",
            ratingUpdated: true,
            comment: { id, content, createdAt: review.createdAt, updatedAt: now() },
        }
    }],

    ["get", /^favorites$/, ({ account }) => account.favorites.map((productId) => ({ id: productId, productId }))],

    ["post", /^favorites$/, ({ account, body }) => {
        const { productId } = body as { productId: number }
        if (!account.favorites.includes(productId)) account.favorites.push(productId)
        return { id: productId, productId, userId: Number(account.user.id), createdAt: now() }
    }],

    ["delete", /^favorites\/(\d+)$/, ({ account, id }) => {
        account.favorites = account.favorites.filter((productId) => productId !== id)
        return null
    }],

    ["get", /^credit-cards$/, ({ account }) => account.cards.map(({ id, lastDigits, expirationDate }) => ({
        id,
        number: lastDigits,
        expirationDate,
        userId: Number(account.user.id),
    }))],

    ["post", /^credit-cards$/, ({ state, account, body }) => {
        const { number, expirationDate } = body as CreateCreditCardRequest
        const card = { id: state.nextId++, lastDigits: number.slice(-LAST_DIGITS), expirationDate }
        account.cards.push(card)
        return { message: "Cartão criado com sucesso!", sucess: true, data: card }
    }],

    ["get", /^orders$/, ({ state, account }) => {
        const orders = account.orders.map(({ cardId, ...order }) => {
            const product = productById(state, order.productId)
            const card = account.cards.find(({ id }) => id === cardId)
            return {
                ...order,
                productName: product?.name,
                productPhoto: product?.photo,
                creditCard: { id: cardId, maskedNumber: `****-****-****-${card?.lastDigits}` },
            }
        })
        return { orders, totalOrders: orders.length }
    }],

    ["post", /^orders$/, ({ state, account, body }) => {
        const { creditCardId, items } = body as CreateOrdersInterface
        const orders = items.map(({ productId, quantity }) => ({
            id: state.nextId++,
            productId,
            quantity,
            totalPrice: Number(productById(state, productId)?.value ?? 0) * quantity,
            cardId: creditCardId,
            createdAt: now(),
        }))
        account.orders.unshift(...orders)
        return { message: "Pedido criado com sucesso", ordersCount: orders.length, orders }
    }],
]
