import { marketPlaceApi } from "../api/marketplace";
import { AuthResponse } from "../interface/http/auth-response";
import { LoginHTTPParams } from "../interface/http/login";
import { RegisterHTTPParams } from "../interface/http/register";
import { UploadAvatarResponse } from "../interface/http/upload-avatar";
import { toAvatarPart } from "../utils/avatar-part";

export const register = async (userData: RegisterHTTPParams) => {

    const { data } = await marketPlaceApi.post<AuthResponse>(
        "/auth/register",
        userData
    )

    return data
}

export const login = async (userData: LoginHTTPParams) => {

    const { data } = await marketPlaceApi.post<AuthResponse>("/auth/login", userData)

    return data
}

export const uploadAvatar = async (avatarURI: string) => {
    const formData = new FormData()

    formData.append("avatar", toAvatarPart(avatarURI))

   const { data } = await marketPlaceApi.post<UploadAvatarResponse>(
    "/user/avatar",
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
)

    // guardamos o caminho relativo como a API entrega; quem renderiza
    // resolve a URL com resolveFileUrl
    return data
}