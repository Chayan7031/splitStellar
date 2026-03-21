import * as Freighter from "@stellar/freighter-api";
import * as StellarSdk from "@stellar/stellar-sdk";

const NETWORK_PASSPHRASE = StellarSdk.Networks.TESTNET;
const RPC_URL = "https://soroban-testnet.stellar.org";

// @ts-ignore
export const server = new StellarSdk.rpc.Server(RPC_URL);

// Real Contract ID from deployment
export const CONTRACT_ID = "CAAWR6S3DOBQLU6LK72KFQYMLD3XE26QIS5Q62BKWVUUPHDKT55YS3DOBQ"; 

export async function checkConnection() {
  // @ts-ignore
  return await Freighter.isConnected();
}

export async function connectWallet() {
  // @ts-ignore
  const publicKey = await Freighter.getPublicKey();
  return publicKey;
}

export async function createGroup(name: string, members: string[]) {
  // @ts-ignore
  const publicKey = await Freighter.getPublicKey();
  if (!publicKey) throw new Error("Wallet not connected");

  // @ts-ignore
  const contract = new StellarSdk.Contract(CONTRACT_ID);

  // Members including the creator
  const allMembers = [publicKey, ...members.filter(m => m.trim() !== "")];
  const uniqueMembers = Array.from(new Set(allMembers));
  
  // @ts-ignore
  const memberAddresses = uniqueMembers.map((m) => StellarSdk.Address.fromString(m));
  
  // @ts-ignore
  const txBuilder = new StellarSdk.TransactionBuilder(
    (await server.getLatestLedger()) as any,
    { fee: "1000", networkPassphrase: NETWORK_PASSPHRASE } as any
  ).addOperation(
    contract.call("create_group", 
      StellarSdk.nativeToScVal(name),
      StellarSdk.nativeToScVal(memberAddresses)
    )
  ).setTimeout(60);

  const tx = txBuilder.build();
  
  // Simulation is required for Soroban
  const sim = await server.simulateTransaction(tx);
  // @ts-ignore
  if (StellarSdk.rpc.Api.isSimulationError(sim)) {
    // @ts-ignore
    throw new Error("Simulation failed: " + sim.error);
  }
  
  // @ts-ignore
  const preparedTx = StellarSdk.rpc.assembleTransaction(tx, sim);
  // @ts-ignore
  const signedTxXdr = await Freighter.signTransaction(preparedTx.toXDR(), { network: "TESTNET" });
  
  // @ts-ignore
  const finalTx = StellarSdk.TransactionBuilder.fromXDR(signedTxXdr, NETWORK_PASSPHRASE) as any;
  const result = await server.sendTransaction(finalTx);
  return result;
}

export async function addExpense(groupId: number, amountXlm: number, description: string) {
    // @ts-ignore
    const publicKey = await Freighter.getPublicKey();
    if (!publicKey) throw new Error("Wallet not connected");

    const amountRaw = BigInt(Math.floor(amountXlm * 10_000_000));
    // @ts-ignore
    const contract = new StellarSdk.Contract(CONTRACT_ID);

    // @ts-ignore
    const txBuilder = new StellarSdk.TransactionBuilder(
        (await server.getLatestLedger()) as any,
        { fee: "1000", networkPassphrase: NETWORK_PASSPHRASE } as any
    ).addOperation(
        contract.call("add_expense",
            StellarSdk.nativeToScVal(groupId, { type: "u32" }),
            StellarSdk.nativeToScVal(amountRaw, { type: "i128" }),
            // @ts-ignore
            StellarSdk.nativeToScVal(StellarSdk.Address.fromString(publicKey)),
            StellarSdk.nativeToScVal(description)
        )
    ).setTimeout(60);

    const tx = txBuilder.build();
    const sim = await server.simulateTransaction(tx);
    // @ts-ignore
    if (StellarSdk.rpc.Api.isSimulationError(sim)) {
      // @ts-ignore
      throw new Error("Simulation failed: " + sim.error);
    }
    // @ts-ignore
    const preparedTx = StellarSdk.rpc.assembleTransaction(tx, sim);
    // @ts-ignore
    const signedTxXdr = await Freighter.signTransaction(preparedTx.toXDR(), { network: "TESTNET" });
    // @ts-ignore
    const finalTx = StellarSdk.TransactionBuilder.fromXDR(signedTxXdr, NETWORK_PASSPHRASE) as any;
    return await server.sendTransaction(finalTx);
}

export async function getBalances(_groupId: number, _members: string[]) {
    return [];
}
