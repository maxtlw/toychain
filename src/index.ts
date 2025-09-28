import { Command } from "commander";

import { initBaseLogger } from "./logging.js";
import { Peer } from "./peer.js";
import { getPeerId, loadOrCreatePeerIdConfig } from "./peerId.js";

const program = new Command();

program
    .option("--node-name <string>", "Name of the node", "default-node")
    .option("-n, --network <mainnet|testnet>", "The network to use", "mainnet")
    .parse();

const options = program.opts();

const { nodeName, network } = options;

const peerIdConfig = await loadOrCreatePeerIdConfig(nodeName, network);
const logger = initBaseLogger({ kid: peerIdConfig.kid, nodeName: nodeName });
logger.info({ peerIdConfig }, "Peer ID config");

logger.info("Starting node");

const peerId = getPeerId(peerIdConfig.publicKey, network);
logger.info({ peerId }, "Peer ID");

const peer = new Peer(peerIdConfig.privateKey, peerIdConfig.publicKey, peerId);
logger.info({ peer }, "Peer");
