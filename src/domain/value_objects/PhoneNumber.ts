export default class PhoneNumber {
    area_code: string;
    number: string;

    constructor(area_code: string, number: string) {
        this.area_code = area_code;
        this.number = number;
    }
    
    static parse(telefone_raw: string): PhoneNumber {
        const telefone_filtered = telefone_raw.trim().replaceAll(" ", "").replaceAll("-", "");
        if (telefone_filtered.startsWith("(")) {
            let area_code = telefone_filtered.slice(1, 3);
            let digits = telefone_filtered.slice(4, 13);
            return new PhoneNumber(area_code, digits);
        }
        let area_code = telefone_filtered.slice(0, 2);
        let digits = telefone_filtered.slice(2, 11);
        return new PhoneNumber(area_code, digits);
    }

    static create(area_code: string, number: string): PhoneNumber {
        const phoneNumber = new PhoneNumber(area_code, number);
        if (!phoneNumber.validate()) {
            throw new Error("Invalid phone number");
        }
        return phoneNumber;
    }

    public value() {
        return `${this.area_code} ${this.number}`;
    }

    public validate(): boolean {
        const phoneRegex = /^\d+$/;
        return phoneRegex.test(this.number);
    }
}
