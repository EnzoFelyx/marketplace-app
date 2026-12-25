import { useTopInset } from "@/shared/hooks/useTopInset"
import { FC } from "react"
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

interface Props {
    children: React.ReactNode
    keyboardOffset?: number
}

export const KeyboardContainer: FC<Props> = ({ children, keyboardOffset = 20 }) => {
    const { edges, contentTop } = useTopInset()

    return (
        <SafeAreaView className="flex-1" edges={[...edges, "right", "bottom", "left"]}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                keyboardVerticalOffset={keyboardOffset}
                className="flex-1"
            >
                <ScrollView
                    contentContainerStyle={{ flexGrow: 1, paddingTop: contentTop }}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                    bounces={false}
                >
                    <View className="grow">
                        {children}
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    )
}