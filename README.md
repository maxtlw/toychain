# Toychain

This project is a small blockchain entirely written in TypeScript. It is my toy project to learn TypeScript, so do not expect great quality.

# Specs

Ed25519 powers both the wallets and the P2P identity.

# P2P identification

## Address creation
To identify a peer, we follow the algorithm `Bech32m (HRP toy) + SHA256(pubkey)`. With inputs `pk: 32-bytes Ed25519` and `network` (mainnet or testnet):
1. pkh = SHA256(pk)
2. Add version (1 byte) and type (1 byte)
3. Create a payload, as: (version:1-byte)(type:1-byte)(pkh:32-bytes)
4. Encode Human-Readable Part (HRP) and payload with Bech32m. HRP is either `toy` for mainner or `toyt` for testnet
5. Final address is `toy1<bech32m-data><checksum>` (or `toyt1...` for testnet)

## Validation
We need to make sure that the peer we are talking to is legit and uses an appropriate version and type. To do so, we need to decode the address using Bech32m and validate that:
* HRP is `toy` or `toyt`, depending on what net we are using;
* Bech32m checksum is valid;
* Version and type match what we support;
* If applicable, `SHA256(pubkey)` matches the decoded pubkey hash.



