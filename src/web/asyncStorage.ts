import { demoSession } from "./api/demoState"
import { browserStorage } from "./browserStorage"

// Na primeira visita o app já abre no catálogo, com a conta de demonstração.
// Depois de "Sair", a store grava a sessão vazia e o login volta a aparecer.
const FIRST_VISIT: Record<string, string> = {
    "marketplace-auth": JSON.stringify({ state: demoSession, version: 0 }),
}

/**
 * Entra no lugar do AsyncStorage na web (ver metro.config.js). Responde na hora, sem Promise:
 * o Zustand carrega a sessão antes da primeira tela, e o login não pisca.
 */
export default {
    getItem: (key: string) => browserStorage.getItem(key) ?? FIRST_VISIT[key] ?? null,
    setItem: browserStorage.setItem,
    removeItem: browserStorage.removeItem,
}
