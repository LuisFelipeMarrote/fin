import BaseEntity from "./BaseEntity.js";

export type User_roles = "admin" | "customer";

export default class User extends BaseEntity {
    private name: string;
    private email: string;
    private password: string;
    private role: User_roles;

    constructor(params: { id?: string; name: string; email: string; password: string; role?: string }) {
        super(params.id);
        this.name = params.name;
        this.email = params.email;
        this.password = params.password;
        this.role = this.getValidRole(params.role);
    }

    private getValidRole(role: string | undefined): User_roles {
        if (!role) {
            return "customer";
        }
        if (!this.isValidRole(role)) throw new Error("Invalid user role.");
        return role;
    }

    getPassword() {
        return this.password;
    }

    isValidRole(role: string): role is User_roles {
        const valid_roles: String[] = ["admin", "customer"];
        return valid_roles.includes(role);
    }

    canAccess(permitted_role: User_roles[]): boolean {
        if (permitted_role.includes(this.role)) return true;
        return false;
    }

    toObject(): any {
        return {
            id: this.getId(),
            name: this.name,
            email: this.email,
            password: this.password,
            role: String(this.role),
        };
    }
}
