export default interface InterfaceBaseRepository<T> {
    save(entity: T): Promise<any>;
    findById(id: string): Promise<T | null>;
    update(entity: T): Promise<T>;
    delete(id: string): Promise<any>;
}
