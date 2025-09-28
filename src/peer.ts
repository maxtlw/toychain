import { component } from "./logging.js";

const logger = component("Peer");

export class Peer {
    #privateKey: string;
    #publicKey: string;
    #peerId: string;

    constructor(privateKey: string, publicKey: string, peerId: string) {
        this.#privateKey = privateKey;
        this.#publicKey = publicKey;
        this.#peerId = peerId;
    }

    print() {
        logger.info({ privateKey: this.#privateKey, publicKey: this.#publicKey, peerId: this.#peerId }, "Peer");
    }
}
