import { usePriceTextViewModel } from "./usePriceTextViewModel"

describe("usePriceTextViewModel", () => {
    it.each([
        [0, "0,00"],
        [49.9, "49,90"],
        [1234567.891, "1.234.567,89"],
    ])("separa o símbolo e formata %p em reais", (value, valueText) => {
        expect(usePriceTextViewModel(value)).toMatchObject({ currencySymbol: "R$", valueText })
    })
})
