# SplitStellar: Transparent Expense Splitting 💸

A fully functional, decentralized Web3 application built on the **Stellar Soroban** blockchain. This dApp allows friends and groups to securely split expenses and settle debts through an optimized Rust smart contract, featuring a premium fintech frontend.

## Deployment Details

*   **Contract ID / Address:** `CD2CQ4RE7AUFQR6N4SSBLIPDJCTI7AO3CFVCTJBJKGFJWFXD4VKBCCR4`
*   **Network:** Stellar Testnet
*   **Deployment Link:** `[Insert Deployment URL Here]` (e.g., Vercel / Netlify)

### Dashboard Preview

![Dashboard Preview](./frontend-app/src/assets/dashboard.png)

### On-Chain Verification

![On-Chain Verification](./frontend-app/src/assets/labStellar.png)

## Features ✨

*   **Non-Custodial Wallet Integration:** Securely connect and sign transactions using the [Freighter Browser Extension](https://www.freighter.app/).
*   **Decentralized Group Management:** Create persistent groups with group members on-chain.
*   **Fair Expense Splitting:** Add expenses paid by any group member, automatically distributing the debt among all other members.
*   **Transparent Balance Tracking:** Real-time visibility of who owes whom within each group.
*   **Streamlined Debt Settlement:** Settle debts directly on the blockchain, updating on-chain balances with cryptographic proof.
*   **Premium Fintech UI:** A beautiful, responsive frontend built with React, Vite, and Tailwind CSS, offering a smooth user experience.

## Project Architecture 🏗️

The project is divided into two main components:

1.  **Smart Contract (`/contracts/expense_split`)**: Written in Rust using the Soroban SDK (v25). It handles group storage, balance calculations, and secure state transitions.
2.  **Frontend (`/frontend-app`)**: A React + Vite Web3 application that interacts with the deployed contract on the Stellar Testnet.

---

## Getting Started 🚀

### Prerequisites

*   [Node.js](https://nodejs.org/) (v18+)
*   [Rust](https://www.rust-lang.org/) (v1.80+)
*   [Stellar CLI](https://developers.stellar.org/docs/build/smart-contracts/getting-started/setup)
*   [Freighter Wallet Extension](https://www.freighter.app/)

### 1. Smart Contract (Phase A)

The contract is ready for use, but if you wish to deploy it yourself:

1.  **Build**:
    ```bash
    cargo build --target wasm32-unknown-unknown --release
    ```
2.  **Run Unit Tests**:
    ```bash
    cargo test -p expense_split
    ```
3.  **Deploy**:
    ```bash
    stellar contract deploy --wasm target/wasm32-unknown-unknown/release/expense_split.wasm --source-account <your-account> --network testnet
    ```

### 2. Frontend Application (Phase B)

1.  Navigate to the frontend directory:
    ```bash
    cd frontend-app
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```
4.  Open `http://localhost:5173`.

### Connecting your Wallet
1.  Install the **Freighter extension**.
2.  Switch the network to **Testnet**.
3.  Fund your account via [Stellar laboratory Friendbot](https://laboratory.stellar.org/#account-creator?network=test).
4.  Click **CONNECT WALLET** in the dashboard header.

## Automation & Tools 📜

The root directory contains a `Makefile` to streamline the Soroban workflow:

*   `make build`: Compiles all contracts to WASM.
*   `make test`: Runs all Rust unit tests for the smart contract.
*   `make clean`: Removes all build artifacts.
*   `make fmt`: Formats all Rust code consistently.

---
Built with 🧡 on **Stellar Soroban**.
