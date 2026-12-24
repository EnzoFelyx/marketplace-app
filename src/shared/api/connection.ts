import { AxiosAdapter } from "axios"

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

/** No celular, o Axios usa o adapter padrão; na web, a demonstração responde sem servidor. */
export const adapter: AxiosAdapter | undefined = undefined
