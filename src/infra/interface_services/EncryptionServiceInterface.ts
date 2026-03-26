export type EncryptionType = {
    content: string;
    iv: string;
    tag: string;
    key_id: string,
};

export default interface EncryptionServiceInterface {
    encrypt(text: string): EncryptionType;
    decrypt(encrypted: EncryptionType): string;
    HMAC(plainText: string): string;
}
