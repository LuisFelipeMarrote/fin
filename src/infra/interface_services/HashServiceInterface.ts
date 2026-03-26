export default interface HashServiceInterface {
    hash(plainText: string): Promise<string>;
    verify(plainText: string, hashedText: string): Promise<boolean>;
}
