const AVATAR_SIZE = 240
const JPEG_QUALITY = 0.85

/** Corta a foto num quadrado pequeno, para ela caber no armazenamento do navegador. */
export const resizeAvatar = async (uri: string): Promise<string> => {
    const image = new Image()
    image.src = uri
    await image.decode()

    const canvas = document.createElement("canvas")
    canvas.width = AVATAR_SIZE
    canvas.height = AVATAR_SIZE

    const side = Math.min(image.naturalWidth, image.naturalHeight)
    const left = (image.naturalWidth - side) / 2
    const top = (image.naturalHeight - side) / 2
    canvas.getContext("2d")?.drawImage(image, left, top, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE)

    return canvas.toDataURL("image/jpeg", JPEG_QUALITY)
}
