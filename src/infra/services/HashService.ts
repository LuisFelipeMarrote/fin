import bcrypt from "bcrypt";
import HashServiceInterface from "../interface_services/HashServiceInterface.js";

export default class HashService implements HashServiceInterface {
    private saltRounds;

    constructor(saltRounds?: number) {
        this.saltRounds = saltRounds || 12;
    }

    async hash(plainText: string): Promise<string> {
        const hash = await bcrypt.hash(plainText, this.saltRounds);
        return hash;
    }

    async verify(plainText: string, hashedText: string): Promise<boolean> {
        const isMatch = await bcrypt.compare(plainText, hashedText);
        return isMatch; 
    }
}
