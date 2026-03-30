import { randomBytes, createCipheriv, createDecipheriv, createHmac } from "crypto";

import EncryptionServiceInterface, { EncryptionType } from "../interface_services/EncryptionServiceInterface.js";

export default class EncryptionService implements EncryptionServiceInterface {
    private algorithm = "aes-256-gcm" as const; // tem que ser assim pq o chiper so pode usar o getAuthTag se for esse algo.
    private key: string;
    private key_id: string;

    constructor(key: string, key_id: string) {
        this.key = key;
        this.key_id = key_id;
    }

    encrypt(text: string): EncryptionType {
        const iv = randomBytes(12);
        const cipher = createCipheriv(this.algorithm, this.key, iv);

        const encrypted = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);

        const authTag = cipher.getAuthTag();

        return {
            content: encrypted.toString("hex"),
            iv: iv.toString("hex"),
            tag: authTag.toString("hex"),
            key_id: this.key_id,
        };
    }

    decrypt(encrypted: EncryptionType): string {
        if (this.key_id != encrypted.key_id) throw new Error("Keys aren't a match. Can't decrypt.");

        const decipher = createDecipheriv(this.algorithm, this.key, Buffer.from(encrypted.iv, "hex"));

        decipher.setAuthTag(Buffer.from(encrypted.tag, "hex"));

        const decrypted = Buffer.concat([decipher.update(Buffer.from(encrypted.content, "hex")), decipher.final()]);

        return decrypted.toString("utf8");
    }

    HMAC(plainText: string): string {
        const hashSecret: string | undefined = process.env.HASH_SECRET;
        if (!hashSecret) throw new Error("Secret isn't defined.");
        return createHmac("sha256", hashSecret).update(plainText).digest("hex");
    }
}
