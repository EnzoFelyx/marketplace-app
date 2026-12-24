/** O FormData do React Native recebe o arquivo como um objeto com o caminho dele. */
export const toAvatarPart = (avatarURI: string) => ({
    uri: avatarURI,
    type: "image/jpeg",
    name: "avatar.jpeg"
}) as unknown as Blob
