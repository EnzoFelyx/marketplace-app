import { PaginatedResponse } from "@/shared/interface/http/paginated-response"
import { ProductRequest } from "@/shared/interface/http/product-request"
import categories from "./data/categories.json"
import products from "./data/products.json"
import seed from "./data/reviews.json"
import { DemoState } from "./demoState"

export { categories }

interface PublicReview {
    id: number
    productId: number
    content: string
    rating: number
    createdAt: string
    author: { id: number, name: string, avatarUrl: string }
}

const seedReviews: PublicReview[] = seed.reviews.map(({ userId, ...review }, index) => ({
    ...review,
    id: -(index + 1),
    author: { id: userId, name: seed.users.find(({ id }) => id === userId)?.name ?? "", avatarUrl: "" },
}))

const newestFirst = (a: { createdAt: string }, b: { createdAt: string }) => b.createdAt.localeCompare(a.createdAt)

const normalize = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()

export const reviewsOf = (state: DemoState, productId: number): PublicReview[] => {
    const visitorReviews = state.accounts.flatMap(({ user, reviews }) => reviews.map((review) => ({
        ...review,
        author: { id: Number(user.id), name: user.name, avatarUrl: user.avatarUrl },
    })))

    return [...visitorReviews, ...seedReviews]
        .filter((review) => review.productId === productId)
        .sort(newestFirst)
}

export const productById = (state: DemoState, productId: number) => {
    const product = products.find(({ id }) => id === productId)
    if (!product) return null

    const ratings = reviewsOf(state, productId).map(({ rating }) => rating)
    const average = ratings.length ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length : 0

    return {
        ...product,
        averageRating: Number(average.toFixed(1)),
        ratingCount: ratings.length,
        category: categories.find(({ id }) => id === product.categoryId),
    }
}

export const paginate = <T>(items: T[], { page, perPage }: ProductRequest["pagination"]): PaginatedResponse<T> => ({
    data: items.slice((page - 1) * perPage, page * perPage),
    page,
    perPage,
    total: items.length,
    totalPages: Math.ceil(items.length / perPage),
})

export const searchProducts = (state: DemoState, { pagination, filters }: ProductRequest) => {
    const search = normalize(filters?.searchText?.trim() ?? "")
    const categoryIds = filters?.categoryIds ?? []
    const min = filters?.minValue ?? 0
    const max = filters?.maxValue ?? Infinity

    const found = products
        .filter(({ name, description, value, categoryId }) => {
            const price = Number(value)
            const category = categories.find(({ id }) => id === categoryId)?.name ?? ""

            return price >= min
                && price <= max
                && (categoryIds.length === 0 || categoryIds.includes(categoryId))
                && normalize(`${name} ${category} ${description}`).includes(search)
        })
        .sort(newestFirst)
        .map(({ id }) => productById(state, id))

    return paginate(found, pagination)
}
