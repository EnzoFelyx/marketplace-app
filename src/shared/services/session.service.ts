import { queryClient } from "../queries/query-client"
import { useCartStore } from "../store/cart-store"
import { useUserStore } from "../store/user-store"
import { localNotificationsService } from "./local-notifications.service"

// Único caminho para encerrar a sessão, tanto no "Sair" quanto quando ela expira.
// Apaga tudo o que é do usuário para a próxima conta no aparelho não ver os dados dele.
const endSession = () => {
    const { products, clearCart } = useCartStore.getState()

    useUserStore.getState().logout()
    products.forEach(({ id }) => localNotificationsService.cancelCartReminder(id))
    clearCart()
    queryClient.clear()
}

export const sessionService = {
    endSession,
}
