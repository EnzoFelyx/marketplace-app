import { phoneMask, unmaskPhone } from "./phone-mask"

describe("phoneMask", () => {
    it.each([
        ["", ""],
        ["11", "11"],
        ["11987", "(11) 987"],
        ["11987654321", "(11) 98765-4321"],
        ["(11) 98765-4321", "(11) 98765-4321"],
        ["119876543219999", "(11) 98765-4321"],
    ])("formata %p como %p", (value, expected) => {
        expect(phoneMask(value)).toBe(expected)
    })
})

describe("unmaskPhone", () => {
    it("deixa só os números", () => {
        expect(unmaskPhone("(11) 98765-4321")).toBe("11987654321")
    })
})
