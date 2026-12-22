import axios, { AxiosInstance, InternalAxiosRequestConfig } from "axios";
import { sessionService } from "../services/session.service";
import { useUserStore } from "../store/user-store";

const getBaseUrl = () => {
    // Precisa ser acessado por dot notation para o Expo inlinar o valor no bundle.
    const url = process.env.EXPO_PUBLIC_API_URL

    if (!url) {
        throw new Error(
            "EXPO_PUBLIC_API_URL não definida. Copie .env.example para .env.local e informe o endereço da API."
        )
    }

    return url
}

export const baseURL = getBaseUrl()

const REFRESH_URL = "/auth/refresh"

type RetryableRequestConfig = InternalAxiosRequestConfig & { isRetry?: boolean }

export class MarketPlaceApiClient {

    private instance: AxiosInstance
    private refreshInProgress: Promise<void> | null = null

    constructor() {
        this.instance = axios.create({
            baseURL,
        })
        this.setupInterceptors()
    }

    getInstance() {
        return this.instance
    }

    private setupInterceptors() {

        this.instance.interceptors.request.use((config) => {

            const { token } = useUserStore.getState()

            if (token) {
                config.headers.Authorization = `Bearer ${token}`
            }

            return config
        }, (error) => {
            return Promise.reject(error)
        })

        this.instance.interceptors.response.use((response) => response,
            async (error) => {

                const originalRequest: RetryableRequestConfig | undefined = error.config
                const isTokenExpired = error.response?.status === 401 && error.response?.data?.message === "Token expirado"

                if (isTokenExpired && originalRequest && !originalRequest.isRetry && originalRequest.url !== REFRESH_URL) {
                    originalRequest.isRetry = true

                    try {
                        await this.ensureFreshToken(originalRequest)
                    } catch {
                        return Promise.reject(new Error("Sessão encerrada, faça o login novamente"))
                    }

                    // O interceptor de request lê o token novo da store ao repetir
                    return this.instance(originalRequest)
                }

                if (error.response && error.response.data) {
                    return Promise.reject(new Error(error.response.data.message))
                } else {
                    return Promise.reject(new Error("Falha na autentificação"))
                }
            }
        )
    }

    private async ensureFreshToken(request: RetryableRequestConfig) {

        const { token } = useUserStore.getState()

        if (!token) {
            throw new Error("Sessão já encerrada")
        }

        // Se a requisição saiu com um token anterior ao da store, ele já foi renovado: basta repetir
        if (request.headers.Authorization !== `Bearer ${token}`) return

        // Todas as requisições que expiram juntas esperam a mesma renovação
        this.refreshInProgress ??= this.refreshTokens().finally(() => {
            this.refreshInProgress = null
        })

        await this.refreshInProgress
    }

    private async refreshTokens() {

        try {
            const { refreshToken, updateTokens } = useUserStore.getState()

            if (!refreshToken) {
                throw new Error("Refresh Token não encontrado")
            }

            const { data: response } = await this.instance.post(REFRESH_URL, {
                refreshToken
            })

            // A store persiste os tokens
            updateTokens({
                token: response.token,
                refreshToken: response.refreshToken
            })
        } catch (error) {
            this.handleUnauthorized()
            throw error
        }
    }

    private handleUnauthorized() {

        delete this.instance.defaults.headers.common["Authorization"]
        sessionService.endSession()

    }
}

export const marketPlaceApi = new MarketPlaceApiClient().getInstance()