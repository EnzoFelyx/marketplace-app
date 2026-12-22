import { QueryClient } from "@tanstack/react-query"

// Fica fora do layout para o encerramento da sessão conseguir limpar o cache
export const queryClient = new QueryClient()
