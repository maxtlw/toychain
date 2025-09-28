import { bytesToHex } from "@noble/hashes/utils.js";
import { bech32 } from "bech32";
import { promises as fs } from "node:fs";
import { z } from "zod";

import { CONFIG_PATH } from "./constants.js";
import { cryptoHash, keyPair } from "./crypto.js";
import { component } from "./logging.js";
import { loadJson } from "./utils.js";

const logger = component("PeerId");

const PEER_ID_FILENAME = "peer-id";

const peerIdConfigSchema = z.object({
    version: z.number().default(1),
    kty: z.enum(["OKP"]).default("OKP"),
    crv: z.enum(["Ed25519"]).default("Ed25519"),
    privateKey: z.string(),
    publicKey: z.string(),
    kid: z.string(),
    createdAt: z.coerce.date().default(new Date()),
});
export type PeerIdConfig = z.infer<typeof peerIdConfigSchema>;

async function loadPeerIdConfig(configPath: string) {
    const config = await loadJson(`${configPath}/${PEER_ID_FILENAME}.json`);
    return peerIdConfigSchema.parse(config);
}

export async function loadOrCreatePeerIdConfig(nodeName: string, network: "mainnet" | "testnet") {
    /*
     * Load peer-id config or create one if it doesn't exist
     */
    const peerConfigPath = `${CONFIG_PATH}/${nodeName}`;
    logger.info({ peerConfigPath }, "Using peer config path");

    // Check if config exists
    const configExists = await fs.stat(peerConfigPath).catch(() => false);
    if (!configExists) {
        // Create config
        logger.info("Creating peer config...");
        await fs.mkdir(peerConfigPath, { recursive: true });
        const { privateKey, publicKey } = keyPair();
        const kid = getKid(publicKey, network);

        const peerIdConfig = peerIdConfigSchema.parse({
            privateKey: privateKey,
            publicKey: publicKey,
            kid: kid,
        });
        await fs.writeFile(`${peerConfigPath}/${PEER_ID_FILENAME}.json`, JSON.stringify(peerIdConfig, null, 2));
        return peerIdConfig;
    } else {
        logger.info("Loading peer config...");
        const peerIdConfig = await loadPeerIdConfig(peerConfigPath);

        // Check that the kid is the same (same network)
        if (peerIdConfig.kid !== getKid(peerIdConfig.publicKey, network)) {
            throw new Error(`Network mismatch: ${peerIdConfig.kid} !== ${getKid(peerIdConfig.publicKey, network)}`);
        }

        return peerIdConfig;
    }
}

export function getPeerId(publicKey: string, network: "mainnet" | "testnet") {
    const hash = cryptoHash(publicKey);
    const networkPrefix = network === "mainnet" ? "toy" : "toyt";

    const version = new Uint8Array([1]);
    const type = new Uint8Array([1]);
    const payload = new Uint8Array([...version, ...type, ...hash]);
    const words = bech32.toWords(payload);
    const bech32m = bech32.encode(networkPrefix, words);
    return bech32m;
}

export function getKid(publicKey: string, network: "mainnet" | "testnet") {
    const hash = cryptoHash(publicKey);
    const hashHex = bytesToHex(hash);
    const networkPrefix = network === "mainnet" ? "toy" : "toyt";
    return `${networkPrefix}:${hashHex.slice(0, 8)}`;
}
