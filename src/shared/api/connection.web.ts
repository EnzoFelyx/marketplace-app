import { demoAdapter } from "@/web/api/demoAdapter"

/** Pasta em que o site hospeda a demonstração: as fotos dos produtos ficam em public/assets/images. */
export const baseURL = process.env.EXPO_BASE_URL ?? ""

export const adapter = demoAdapter
