import { useImage } from "@/shared/hooks/useImage"
import { useModal } from "@/shared/hooks/useModal"
import { useUploadAvatarMutation } from "@/shared/queries/auth/use-upload-avatar.mutation"
import { useUpdateProfileMutation } from "@/shared/queries/profile/use-update.profile.mutation"
import { localNotificationsService } from "@/shared/services/local-notifications.service"
import { useCartStore } from "@/shared/store/cart-store"
import { useModalStore } from "@/shared/store/modal-store"
import { useUserStore } from "@/shared/store/user-store"
import { phoneMask, unmaskPhone } from "@/shared/utils/phone-mask"
import { yupResolver } from "@hookform/resolvers/yup"
import { CameraType } from "expo-image-picker"
import { useForm } from "react-hook-form"
import { ProfileFormData, profileScheme } from "./profile.scheme"

export const useProfileViewModel = () => {

    const { user, logout } = useUserStore()

    const updateProfileData = useUpdateProfileMutation()

    const { products, clearCart } = useCartStore()

    const uploadAvatarMutation = useUploadAvatarMutation()

    const { handleSelectImage } = useImage({
        callBack: async (URI) => {
            if (URI) {
                await uploadAvatarMutation.mutateAsync(URI)
            }
        },
        cameraType: CameraType.front
    })

    const { showSelection } = useModal()

    const { closeModal } = useModalStore()

    const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<ProfileFormData>({
        resolver: yupResolver(profileScheme),
        defaultValues: {
            name: user?.name ?? "",
            email: user?.email ?? "",
            phone: phoneMask(user?.phone ?? ""),
            newPassword: undefined,
            password: undefined
        }
    })

    const validatePassword = (userData: ProfileFormData) => {
        if (!userData.password) return true
        if (userData.password === userData.newPassword && userData.password?.length > 0) return false
        return true
    }

    const onSubmit = handleSubmit(async (userData) => {
        if (!validatePassword(userData)) return
        await updateProfileData.mutateAsync({
            ...userData,
            phone: unmaskPhone(userData.phone)
        })
    })

    const handleLogout = () => showSelection({
        title: "Sair",
        message: "Tem certeza que deseja sair da sua conta?",
        options: [
            {
                text: "Continuar logado",
                onPress: closeModal,
                variant: "secondary"
            },
            {
                variant: "danger",
                onPress: () => {
                    logout()
                    products.forEach(({ id }) => localNotificationsService.cancelCartReminder(id))
                    clearCart()
                    closeModal()
                },
                text: "Sair"
            }
        ]

    })

    return {
        onSubmit,
        control,
        avatarURI: user?.avatarUrl,
        isSubmitting,
        handleLogout,
        handleSelectImage,
        phoneMask,
    }
}