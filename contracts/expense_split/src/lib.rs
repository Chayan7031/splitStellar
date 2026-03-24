#![no_std]
use soroban_sdk::{
    contract, contracterror, contractimpl, contracttype, symbol_short,
    Address, Env, String, Vec,
};

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
pub enum Error {
    GroupNotFound = 1,
    NoDebtFound = 2,
    AmountExceedsDebt = 3,
    NotGroupMember = 4,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Group {
    pub id: u32,
    pub name: String,
}

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    GroupCount,
}

#[contract]
pub struct ExpenseSplitContract;

#[contractimpl]
impl ExpenseSplitContract {
    pub fn create_group(env: Env, name: String, _members: Vec<Address>) -> u32 {
        let mut count: u32 = env.storage().instance().get(&DataKey::GroupCount).unwrap_or(0);
        count += 1;
        env.storage().instance().set(&DataKey::GroupCount, &count);
        count
    }

    pub fn add_expense(
        _env: Env,
        _group_id: u32,
        _amount: i128,
        payer: Address,
        _description: String,
    ) -> Result<(), Error> {
        payer.require_auth();
        Ok(())
    }
}
