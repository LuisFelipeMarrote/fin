import BaseEntity from "./BaseEntity.js";
import { Vaccine } from "../value_objects/Vaccine.js";

type Gender = "male" | "female";

export type PetCreationDTO = {
    name: string;
    castrated?: boolean;
    gender?: string;
    health_issues?: string;
    birth?: Date;
    vaccines?: Vaccine[];
};

export default class Pet extends BaseEntity {
    private name: string;
    private castrated: boolean = false;
    private gender?: Gender;
    private health_issues?: string;
    private birth?: Date;
    private vaccines?: Vaccine[]; // vaccines

    constructor(input: {
        id?: string;
        name: string;
        castrated: boolean;
        gender?: string;
        health_issues?: string;
        birth?: Date;
        vaccines?: Vaccine[];
    }) {
        super(input.id);
        this.name = input.name;
        this.castrated = input.castrated;
        if (input.gender) this.gender = this.genderValidation(input.gender);
        this.health_issues = input.health_issues;
        this.birth = input.birth;
        this.vaccines = input.vaccines;
    }

    isOlderThanDate(date: Date): boolean | null {
        if (!this.birth) return null;
        return this.birth < date;
    }

    // daqui a 1 semana eu quero saber quais vao fazer 5/6 meses de vida
    // e retornar true caso eles não estejam castrados.
    // pois significa que devem ser
    needsToBeCastrated(now: Date): boolean {
        console.log(`Id: ${this.getId()}`);
        console.log(`Castrated: ${this.castrated}`);
        if (this.castrated) return false;
        const treshold: Date = new Date(now.setDate(now.getDate() + 7));
        console.log(`Treshold: ${treshold}`);
        console.log(`Gender: ${this.gender}`);
        if (this.gender == "female" || !this.gender) {
            treshold.setMonth(treshold.getMonth() - 5);
        } else {
            treshold.setMonth(treshold.getMonth() - 6);
        }
        console.log(`Birth: ${this.birth}`);
        if (!this.birth || treshold > this.birth) return true;
        return false;
    }

    isCastrated(): boolean {
        return this.castrated;
    }

    public genderValidation(input: string): Gender {
        const allowedGender = ["male", "female"];
        if (!allowedGender.includes(input)) throw new Error("Invalid gender assignment");
        return input as Gender;
    }

    public setDefinitiveName(name: string) {
        this.name = name;
    }

    toObject(): any {
        return {
            id: this.getId(),
            name: this.name,
            gender: this.gender?.toString(),
            health_issues: this.health_issues,
            castrated: this.castrated,
            birth: this.birth,
            vaccines: this.vaccines,
        };
    }
}

// class PetMother extends Pet {
//     private kids?: string[]; // kids' id
//     private labor_day?: Date;

//     constructor(input: any) {
//         super(input);
//     }
// }
