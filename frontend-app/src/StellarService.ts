import freighter from "@stellar/freighter-api";
import * as StellarSdk from "@stellar/stellar-sdk";

const NETWORK_PASSPHRASE = StellarSdk.Networks.TESTNET;
const RPC_URL = "https://soroban-testnet.stellar.org";

// @ts-ignore
export const server = new StellarSdk.rpc.Server(RPC_URL);

// Real Contract ID from deployment
export const CONTRACT_ID = "CD2CQ4RE7AUFQR6N4SSBLIPDJCTI7AO3CFVCTJBJKGFJWFXD4VKBCCR4"; // Updated with the user's deployed ID

export async function checkConnection() {
  return await freighter.isConnected();
}

export async function connectWallet() {
  if (!(await freighter.isConnected())) {
    throw new Error("Freighter wallet not found. Please install it.");
  }
  
  try {
    const { address } = await freighter.getAddress();
    return address;
  } catch (e) {
    console.error("User denied or error getting address:", e);
    throw new Error("Failed to get address from Freighter.");
  }
}

export async function createGroup(name: string, members: string[]) {
  const { address } = await freighter.getAddress();
  if (!address) throw new Error("Wallet not connected");

  // Fetch account to get the current sequence number
  const account = await server.getAccount(address);
  // @ts-ignore
  const contract = new StellarSdk.Contract(CONTRACT_ID);

  // Members including the creator
  const allMembers = [address, ...members.filter(m => m.trim() !== "")];
  const uniqueMembers = Array.from(new Set(allMembers));
  
  // @ts-ignore
  const memberAddresses = uniqueMembers.map((m) => StellarSdk.Address.fromString(m));
  
  // @ts-ignore
  const txBuilder = new StellarSdk.TransactionBuilder(account, {
    fee: "1000",
    networkPassphrase: NETWORK_PASSPHRASE,
  }).addOperation(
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
  const signedTxXdr = await freighter.signTransaction(preparedTx.toXDR(), { networkPassphrase: NETWORK_PASSPHRASE });
  
  // @ts-ignore
  const finalTx = StellarSdk.TransactionBuilder.fromXDR(signedTxXdr, NETWORK_PASSPHRASE) as any;
  const result = await server.sendTransaction(finalTx);
  return result;
}

export async function addExpense(groupId: number, amountXlm: number, description: string) {
    const { address } = await freighter.getAddress();
    if (!address) throw new Error("Wallet not connected");

    const account = await server.getAccount(address);
    const amountRaw = BigInt(Math.floor(amountXlm * 10_000_000));
    // @ts-ignore
    const contract = new StellarSdk.Contract(CONTRACT_ID);

    // @ts-ignore
    const txBuilder = new StellarSdk.TransactionBuilder(account, {
        fee: "1000",
        networkPassphrase: NETWORK_PASSPHRASE,
    }).addOperation(
        contract.call("add_expense",
            StellarSdk.nativeToScVal(groupId, { type: "u32" }),
            StellarSdk.nativeToScVal(amountRaw, { type: "i128" }),
            // @ts-ignore
            StellarSdk.nativeToScVal(StellarSdk.Address.fromString(address)),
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
    const signedTxXdr = await freighter.signTransaction(preparedTx.toXDR(), { networkPassphrase: NETWORK_PASSPHRASE });
    // @ts-ignore
    const finalTx = StellarSdk.TransactionBuilder.fromXDR(signedTxXdr, NETWORK_PASSPHRASE) as any;
    return await server.sendTransaction(finalTx);
}

export async function getBalances(_groupId: number, _members: string[]) {
    return [];
}
