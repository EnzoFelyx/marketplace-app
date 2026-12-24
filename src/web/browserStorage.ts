// O portfólio e as outras demonstrações dividem o mesmo endereço, e portanto o mesmo localStorage.
const PREFIX = "marketplace-demo."

// Sem localStorage (navegação privada, espaço cheio), a demonstração continua, só não lembra da visita.
const memory = new Map<string, string>()

export const browserStorage = {
    getItem: (key: string): string | null => {
        try {
            return memory.get(key) ?? window.localStorage.getItem(PREFIX + key)
        } catch (error) {
            console.warn("[Demo] - localStorage indisponível:", error)
            return null
        }
    },

    setItem: (key: string, value: string): void => {
        try {
            window.localStorage.setItem(PREFIX + key, value)
            memory.delete(key)
        } catch (error) {
            console.warn("[Demo] - localStorage indisponível:", error)
            memory.set(key, value)
        }
    },

    removeItem: (key: string): void => {
        memory.delete(key)
        try {
            window.localStorage.removeItem(PREFIX + key)
        } catch (error) {
            console.warn("[Demo] - localStorage indisponível:", error)
        }
    },
}
