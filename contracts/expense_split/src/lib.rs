#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, Map, String, Vec, symbol_short, Symbol};

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Group(u32),
    GroupCount,
    Balance(u32, Address, Address), // (group_id, debtor, creditor)
    Members(u32),
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Group {
    pub id: u32,
    pub name: String,
}

#[contract]
pub struct ExpenseSplitContract;

#[contractimpl]
impl ExpenseSplitContract {
    pub fn create_group(env: Env, name: String, members: Vec<Address>) -> u32 {
        let mut count: u32 = env.storage().instance().get(&DataKey::GroupCount).unwrap_or(0);
        count += 1;

        let group = Group {
            id: count,
            name,
        };

        env.storage().instance().set(&DataKey::Group(count), &group);
        env.storage().instance().set(&DataKey::Members(count), &members);
        env.storage().instance().set(&DataKey::GroupCount, &count);

        count
    }

    pub fn add_expense(
        env: Env,
        group_id: u32,
        amount: i128,
        payer: Address,
        _description: String,
    ) {
        payer.require_auth();

        let members: Vec<Address> = env
            .storage()
            .instance()
            .get(&DataKey::Members(group_id))
            .expect("Group not found");

        let member_count = members.len() as i128;
        let share = amount / member_count;

        for member in members.iter() {
            if member == payer {
                continue;
            }

            // member owes payer 'share'
            let key = DataKey::Balance(group_id, member.clone(), payer.clone());
            let current_balance: i128 = env.storage().persistent().get(&key).unwrap_or(0);
            
            // Check if payer already owes member
            let reverse_key = DataKey::Balance(group_id, payer.clone(), member.clone());
            let reverse_balance: i128 = env.storage().persistent().get(&reverse_key).unwrap_or(0);

            if reverse_balance >= share {
                env.storage().persistent().set(&reverse_key, &(reverse_balance - share));
            } else {
                let remaining_share = share - reverse_balance;
                env.storage().persistent().set(&reverse_key, &0);
                env.storage().persistent().set(&key, &(current_balance + remaining_share));
            }
        }
    }

    pub fn get_balance(env: Env, group_id: u32, debtor: Address, creditor: Address) -> i128 {
        let key = DataKey::Balance(group_id, debtor, creditor);
        env.storage().persistent().get(&key).unwrap_or(0)
    }

    pub fn settle_debt(env: Env, group_id: u32, debtor: Address, creditor: Address, amount: i128) {
        debtor.require_auth();

        let key = DataKey::Balance(group_id, debtor.clone(), creditor.clone());
        let current_balance: i128 = env.storage().persistent().get(&key).expect("No debt found");

        if amount > current_balance {
            panic!("Amount exceeds debt");
        }

        env.storage().persistent().set(&key, &(current_balance - amount));
    }

    pub fn get_group_members(env: Env, group_id: u32) -> Vec<Address> {
        env.storage().instance().get(&DataKey::Members(group_id)).unwrap_or(Vec::new(&env))
    }
    
    pub fn get_group(env: Env, group_id: u32) -> Group {
        env.storage().instance().get(&DataKey::Group(group_id)).expect("Group not found")
    }
}

#[cfg(test)]
mod test;
