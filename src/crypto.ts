import { ed25519 } from "@noble/curves/ed25519.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { utf8ToBytes, bytesToHex } from "@noble/hashes/utils.js";
import { randomBytes } from "node:crypto";

export function keyPair() {
    /**
     * Generates a new Ed25519 key pair.
     */
    const privateKey = randomBytes(32);
    const publicKey = ed25519.getPublicKey(privateKey);

    // Validate that it works
    const signature = ed25519.sign(utf8ToBytes("Hello, world!"), privateKey);
    const isValid = ed25519.verify(signature, utf8ToBytes("Hello, world!"), publicKey);
    if (!isValid) {
        throw new Error("Invalid key pair");
    }

    return { privateKey: bytesToHex(privateKey), publicKey: bytesToHex(publicKey) };
}

export function cryptoHash(data: string) {
    return sha256(utf8ToBytes(data));
}
