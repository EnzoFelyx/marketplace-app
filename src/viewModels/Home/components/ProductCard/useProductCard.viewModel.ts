import { ProductInterface } from "@/shared/interface/product"

const MAX_NAME_LENGTH = 22

interface Props {
    product: ProductInterface
}

export const useProductCardViewModel = ({ product }: Props) => {

    const formatProductName = (name: string) => {
        if (name.length > MAX_NAME_LENGTH) {
            return `${name.slice(0, MAX_NAME_LENGTH)}...`
        }
        return name
    }

    const displayName = formatProductName(product.name)

    const formatRating = product.averageRating.toFixed(1).replace(".",",")


    return {
        product,
        displayName,
        formatRating
    }
}