import { useTopInset } from "@/shared/hooks/useTopInset";
import { FC } from "react";
import { FlatList, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CartCard } from "./components/CartCard";
import { EmptyCart } from "./components/EmptyCart";
import { useCartViewModel } from "./useCart.viewModel";
import { CartHeader } from "./components/CartHeader";
import { CartFooter } from "./components/CartFooter";


export const CartView: FC<ReturnType<typeof useCartViewModel>> = ({
    products,
    openCartBottomSheet,
}) => {

    const { edges, contentTop } = useTopInset();

    return (
        <SafeAreaView className="flex-1" edges={edges}>
            <FlatList
                contentContainerStyle={{ paddingTop: contentTop }}
                data={products}
                renderItem={({ item }) => <CartCard product={item} />}
                keyExtractor={({ id }) => `product-cart-id-${id}`}
                ListEmptyComponent={<EmptyCart />}
                ListHeaderComponent={<CartHeader />}
                ListFooterComponent={products.length > 0 ?
                    <CartFooter openCartBottomSheet={openCartBottomSheet} /> : undefined
                }
                contentContainerClassName={`px-[16px] ${Platform.OS === "web" ? "pb-[120px]" : ""}`}
            />
        </SafeAreaView>
    )
}