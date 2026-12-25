import { useTopInset } from "@/shared/hooks/useTopInset"
import { FC } from "react"
import { FlatList, Platform, Text, View } from "react-native"
import { useOrdersViewModel } from "./useOrder.viewModel"
import { SafeAreaView } from "react-native-safe-area-context"
import { OrderItem } from "./components/OrderItem"
import { EmptyOrder } from "./components/EmptyOrder"
import { HeaderOrder } from "./components/HeaderOrder"
import { ErrorOrders } from "./components/ErrorOrders"
import { LoadingOrder } from "./components/LoadingOrder"

export const OrderView: FC<ReturnType<typeof useOrdersViewModel>> = ({
    orders,
    error,
    isLoading
}) => {

    const { edges, contentTop } = useTopInset()

    if (error) return <ErrorOrders />
    if (isLoading) return <LoadingOrder />

    return (
        <SafeAreaView className="flex-1" edges={edges}>
            <FlatList
                contentContainerStyle={{ paddingTop: contentTop }}
                contentContainerClassName={`px-[16px] ${Platform.OS === "ios" ? "" : "pb-[120px]"}`}
                data={orders}
                renderItem={({ item: order }) => <OrderItem order={order} />}
                keyExtractor={({ id }) => `order-${id}`}
                ListHeaderComponent={HeaderOrder}
                ListEmptyComponent={EmptyOrder}
            />
        </SafeAreaView>
    )
}