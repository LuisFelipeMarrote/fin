export class DeniedPermissionError extends Error {
    public readonly field?: string;

    constructor(message: string, field?: string) {
        super(message);
        this.name = "DeniedPermissionError"; // Explicitly set the name for better stack traces
        this.field = field;

        // Maintain the correct prototype chain when compiling to ES5 or older targets
        Object.setPrototypeOf(this, DeniedPermissionError.prototype);
    }
}

export class UserNotFoundError extends Error {
    public readonly field?: string;

    constructor(field?: string) {
        super("User not found");
        this.name = "UserNotFoundError"; // Explicitly set the name for better stack traces
        this.field = field;

        // Maintain the correct prototype chain when compiling to ES5 or older targets
        Object.setPrototypeOf(this, UserNotFoundError.prototype);
    }
}
