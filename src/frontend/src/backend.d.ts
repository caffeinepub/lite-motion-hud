import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Widget {
    value: string;
    name: string;
    widgetType: WidgetType;
}
export enum WidgetType {
    cpu = "cpu",
    memory = "memory",
    custom = "custom",
    network = "network",
    pulse = "pulse"
}
export interface backendInterface {
    addSystemLog(log: string): Promise<void>;
    addWidget(widget: Widget): Promise<void>;
    getSystemLogs(): Promise<Array<string>>;
    getWidgets(): Promise<Array<Widget>>;
    removeWidget(name: string): Promise<void>;
}
