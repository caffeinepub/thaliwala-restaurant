import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Sticker {
    id: string;
    name: string;
    emoji: string;
    category: string;
}
export interface backendInterface {
    getFavoriteCount(): Promise<bigint>;
    getFavorites(): Promise<Array<string>>;
    getStickers(): Promise<Array<Sticker>>;
    toggleFavorite(stickerId: string): Promise<boolean>;
}
