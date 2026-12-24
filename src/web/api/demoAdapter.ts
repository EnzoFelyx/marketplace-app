import { AxiosAdapter, AxiosError, AxiosResponse, InternalAxiosRequestConfig } from "axios"
import { DemoApiError, privateRoutes, publicRoutes } from "./demoRoutes"
import { loadDemoState, saveDemoState, tokenFor } from "./demoState"

/** Tempo de uma API de verdade, para os skeletons e carregamentos aparecerem. */
const RESPONSE_DELAY_MS = 350

const wait = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds))

const respond = async ({ method = "get", url = "", headers, data }: InternalAxiosRequestConfig) => {
    const path = url.replace(/^\//, "")
    const state = loadDemoState()
    const body: unknown = typeof data === "string" ? JSON.parse(data) : data
    const matches = ([routeMethod, pattern]: readonly [string, RegExp, unknown]) =>
        routeMethod === method.toLowerCase() && pattern.test(path)

    const run = async () => {
        const publicRoute = publicRoutes.find(matches)
        if (publicRoute) return publicRoute[2]({ state, body, id: NaN })

        const account = state.accounts.find(({ user }) => headers.Authorization === `Bearer ${tokenFor(user)}`)
        if (!account) throw new DemoApiError(401, "Sessão encerrada, faça o login novamente")

        const route = privateRoutes.find(matches)
        if (!route) throw new DemoApiError(404, `Rota não encontrada: ${method} ${path}`)

        const id = Number(route[1].exec(path)?.[1])
        return route[2]({ state, account, body, id })
    }

    const result = await run()
    if (method.toLowerCase() !== "get") saveDemoState(state)
    return result
}

/**
 * Responde às chamadas do Axios no próprio navegador, com as rotas e os formatos da API do desafio.
 * O client, os interceptors, os services e o React Query são os mesmos do celular.
 */
export const demoAdapter: AxiosAdapter = async (config) => {
    await wait(RESPONSE_DELAY_MS)

    const createResponse = (status: number, data: unknown): AxiosResponse =>
        ({ config, status, data, statusText: "", headers: {} })

    try {
        return createResponse(200, await respond(config))
    } catch (error) {
        const status = error instanceof DemoApiError ? error.status : 500
        const message = error instanceof Error ? error.message : "Falha na demonstração"
        throw new AxiosError(message, undefined, config, undefined, createResponse(status, { message }))
    }
}
