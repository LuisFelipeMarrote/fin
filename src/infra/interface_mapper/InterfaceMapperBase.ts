export default interface InterfaceMapperBase<T> {
    fromPersistence(raw: any): T;
    toPersistence(entity: T): any;
}
