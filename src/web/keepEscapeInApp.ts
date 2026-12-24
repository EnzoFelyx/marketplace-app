import { useBottomSheetStore } from "@/shared/store/bottomsheet-store"

const OPEN_MODAL = '[role="dialog"], [aria-modal="true"]'

/**
 * Dentro do portfólio, o Esc fecha a janela da demonstração. Com um modal ou uma folha aberta, ele
 * fecha só isso: a tecla marcada aqui é ignorada pela página de fora. O modal já se fecha sozinho.
 */
export const keepEscapeInApp = () => {
    window.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return

        if (document.querySelector(OPEN_MODAL)) {
            event.preventDefault()
            return
        }

        const { isOpen, close } = useBottomSheetStore.getState()
        if (isOpen) {
            event.preventDefault()
            close()
        }
    }, true)
}
