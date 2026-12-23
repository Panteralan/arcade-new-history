namespace historia {
    export interface Task {
        isDone(): boolean;
        key?: string;
        cancel?: () => void;
    }
}
