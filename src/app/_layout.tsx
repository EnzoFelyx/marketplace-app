import '@/web/setup';
import { Modal } from '@/components/Modal';
import { queryClient } from '@/shared/queries/query-client';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from "expo-router";
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import ToastManeger from 'toastify-react-native';
import '../styles/global.css';
import { useNotifications } from '@/shared/hooks/useNotifications';
import { useOneSignalSetup } from '@/shared/hooks/useOneSignal';

export default function RootLayout() {

    useNotifications()
    useOneSignalSetup()

    return (
        <GestureHandlerRootView className='flex-1'>
            <QueryClientProvider client={queryClient}>
                <Stack screenOptions={{
                    headerShown: false,
                }}>
                    <Stack.Screen name="(public)" />
                    <Stack.Screen name="(private)" />
                </Stack>
                <Modal />
                <ToastManeger useModal={false} />

            </QueryClientProvider>
        </GestureHandlerRootView>
    )
}