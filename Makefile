default: build

build:
	cargo build --target wasm32-unknown-unknown --release

test:
	cargo test

clean:
	cargo clean

fmt:
	cargo fmt --all

.PHONY: default build test clean fmt
