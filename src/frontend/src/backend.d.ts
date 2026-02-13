import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface MaterialListItem {
    component: ComponentType;
    totalCost: bigint;
    quantity: number;
    unitCost: bigint;
}
export type CadEntity = {
    __kind__: "rectangle";
    rectangle: {
        bottomRight: CadPoint;
        layer: string;
        topLeft: CadPoint;
    };
} | {
    __kind__: "line";
    line: {
        end: CadPoint;
        layer: string;
        start: CadPoint;
    };
} | {
    __kind__: "circle";
    circle: {
        center: CadPoint;
        layer: string;
        radius: number;
    };
};
export interface Size {
    value: number;
    unit: Variant_mm;
}
export interface User {
    username: string;
    userId: Principal;
    role: Role;
}
export interface CadPoint {
    x: number;
    y: number;
}
export type ComponentType = {
    __kind__: "mcb";
    mcb: {
        rating: IecRating;
    };
} | {
    __kind__: "mccb";
    mccb: {
        rating: IecRating;
    };
} | {
    __kind__: "contactor";
    contactor: {
        rating: IecRating;
    };
} | {
    __kind__: "busbar";
    busbar: {
        size: Size;
    };
} | {
    __kind__: "relay";
    relay: {
        rating: IecRating;
    };
};
export interface CadLayer {
    name: string;
    color: string;
    visible: boolean;
}
export interface CadData {
    snapping: boolean;
    gridSize: number;
    layers: Array<CadLayer>;
    entities: Array<CadEntity>;
}
export interface QuotationMetadata {
    reference?: string;
    lastCreatedTimestamp?: bigint;
}
export interface ProjectInput {
    name: string;
    gstRate: bigint;
}
export interface IecRating {
    value: number;
    unit: Variant_amp;
}
export type ProjectEntityChange = {
    __kind__: "add";
    add: CadEntity;
} | {
    __kind__: "delete";
    delete: CadEntity;
} | {
    __kind__: "update";
    update: {
        updated: CadEntity;
        original: CadEntity;
    };
};
export type ProjectId = number;
export interface ProjectComponentInput {
    projectId: ProjectId;
    quantity: number;
    componentType: ComponentType;
    unitCost: bigint;
}
export interface ClientDetails {
    name: string;
    email: string;
    address: string;
    phone: string;
}
export interface ProjectCosts {
    totalCost: bigint;
    componentTotal: bigint;
    gstAmount: bigint;
    grandTotal: bigint;
    markup: bigint;
    laborCost: bigint;
}
export interface ProjectComponent {
    projectId: ProjectId;
    quantity: number;
    componentType: ComponentType;
    unitCost: bigint;
}
export interface Project {
    id: ProjectId;
    owner: Principal;
    modifiedAt: bigint;
    name: string;
    createdAt: bigint;
    gstRate: bigint;
}
export enum Role {
    admin = "admin",
    staff = "staff"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_amp {
    amp = "amp"
}
export enum Variant_mm {
    mm = "mm"
}
export interface backendInterface {
    addComponent(input: ProjectComponentInput): Promise<ProjectComponent>;
    applyEntityChange(projectId: ProjectId, changes: Array<ProjectEntityChange>): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    assignUserRole(user: Principal, role: Role): Promise<void>;
    createProject(input: ProjectInput): Promise<Project>;
    getCadData(projectId: ProjectId): Promise<CadData | null>;
    getCallerUserProfile(): Promise<User | null>;
    getCallerUserRole(): Promise<UserRole>;
    getClientDetails(projectId: ProjectId): Promise<ClientDetails | null>;
    getComponentsByProject(projectId: ProjectId): Promise<Array<ProjectComponent>>;
    getMaterialList(projectId: ProjectId): Promise<Array<MaterialListItem>>;
    getProjectById(projectId: ProjectId): Promise<Project>;
    getProjectCost(projectId: ProjectId): Promise<ProjectCosts>;
    getProjects(userId: Principal): Promise<Array<Project>>;
    getQuotationMetadata(projectId: ProjectId): Promise<QuotationMetadata | null>;
    getUserProfile(user: Principal): Promise<User | null>;
    isCallerAdmin(): Promise<boolean>;
    listUsers(): Promise<Array<User>>;
    persistProjectEditorState(projectId: ProjectId): Promise<void>;
    saveCadData(projectId: ProjectId, cadData: CadData): Promise<void>;
    saveCallerUserProfile(arg0: User): Promise<void>;
    saveClientDetails(projectId: ProjectId, details: ClientDetails): Promise<void>;
    updateQuotationMetadata(projectId: ProjectId, reference: string | null): Promise<void>;
}
