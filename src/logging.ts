// logging.ts
import process from "node:process";
import type { Logger } from "pino";
import pino from "pino";

// Implement singleton pattern
let root: Logger | null = null;

export type BaseCtx = { kid: string; nodeName: string };

export function initBaseLogger(baseCtx: BaseCtx, level = process.env.LOG_LEVEL ?? "info"): Logger {
    if (root) {
        return root;
    }
    const isDev = process.env.NODE_ENV !== "production";
    return pino({
        level,
        base: baseCtx,
        formatters: {
            level: (label) => ({ level: label }),
        },
        transport: isDev
            ? { target: "pino-pretty", options: { colorize: true, singleLine: true } }
            : undefined,
    });
}

function getLogger(): Logger {
    if (!root) throw new Error("logger not initialized");
    return root;
}

export function component(name: string): Logger {
    return getLogger().child({ component: name });
}
