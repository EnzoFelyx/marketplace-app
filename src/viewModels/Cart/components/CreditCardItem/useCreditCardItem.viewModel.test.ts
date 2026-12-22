import { CreditCard } from "@/shared/interface/credit.card"
import { useCreditCardItemViewModel } from "./useCreditCardItem.viewModel"

describe("useCreditCardItemViewModel", () => {
    it("mostra só os 4 últimos dígitos e a validade em mês e ano", () => {
        const creditCard = {
            number: "4111111111111234",
            expirationDate: new Date(2029, 4, 31),
        } as CreditCard

        expect(useCreditCardItemViewModel(creditCard)).toMatchObject({
            formatedCardNumber: "1234",
            formartedExpirationDate: "05/2029",
        })
    })
})
