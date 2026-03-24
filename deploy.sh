#!/bin/bash

# This script builds and deploys the expense_split contract to Stellar Testnet.
# It also generates TypeScript bindings for the frontend.

set -e

# Configuration
NETWORK="testnet"
SOURCE="alice" # Replace with your stellar identity
CONTRACT_NAME="expense_split"

echo "Building contract..."
cargo build --target wasm32-unknown-unknown --release

WASM_PATH="target/wasm32-unknown-unknown/release/${CONTRACT_NAME}.wasm"

if [ ! -f "$WASM_PATH" ]; then
    echo "Error: WASM file not found at $WASM_PATH"
    exit 1
fi

echo "Installing contract on ${NETWORK}..."
CONTRACT_ID=$(stellar contract install --network ${NETWORK} --source ${SOURCE} --wasm ${WASM_PATH})

echo "Contract installed with ID: ${CONTRACT_ID}"

# Save contract ID to a file for the frontend
echo "Saving contract ID to .contract_id..."
echo $CONTRACT_ID > .contract_id

echo "Generating TypeScript bindings..."
mkdir -p ./frontend-app/src/contracts/${CONTRACT_NAME}
stellar contract bindings typescript --network ${NETWORK} --output-dir ./frontend-app/src/contracts/${CONTRACT_NAME} --contract-id ${CONTRACT_ID} --overwrite

echo "Standardization complete!"
