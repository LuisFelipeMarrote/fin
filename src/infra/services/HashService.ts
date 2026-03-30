import { hash, compare } from "bcrypt";

import HashServiceInterface from "../interface_services/HashServiceInterface.js";

export default class HashService implements HashServiceInterface {
    private saltRounds;

    constructor(saltRounds?: number) {
        this.saltRounds = saltRounds || 12;
    }

    async hash(plainText: string): Promise<string> {
        const hashed = await hash(plainText, this.saltRounds);
        return hashed;
    }

    async verify(plainText: string, hashedText: string): Promise<boolean> {
        const isMatch = await compare(plainText, hashedText);
        return isMatch;
    }
}
