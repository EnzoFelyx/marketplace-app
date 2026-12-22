import { localNotificationsService } from "@/shared/services/local-notifications.service"
import { useCartStore } from "@/shared/store/cart-store"

export const useCartCardViewModel = () => {

    const { updateQuantity } = useCartStore()

    const handleIncrement = (productId: number, quantity: number) => {
        updateQuantity({ productId, quantity: quantity + 1 })
    }

    const handleDecrement = (productId: number, quantity: number) => {
        const newQuantity = quantity - 1

        updateQuantity({ productId, quantity: newQuantity })

        if (newQuantity <= 0) {
            localNotificationsService.cancelCartReminder(productId)
        }
    }

    return {
        handleDecrement,
        handleIncrement
    }
}