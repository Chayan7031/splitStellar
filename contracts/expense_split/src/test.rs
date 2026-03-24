#![cfg(test)]
use super::*;
use soroban_sdk::{testutils::Address as _, Env, Vec};

#[test]
fn test_expense_split() {
    let env = Env::default();
    let contract_id = env.register_contract(None, ExpenseSplitContract);
    let client = ExpenseSplitContractClient::new(&env, &contract_id);

    let user1 = Address::generate(&env);
    let user2 = Address::generate(&env);
    let user3 = Address::generate(&env);

    let members = Vec::from_array(&env, [user1.clone(), user2.clone(), user3.clone()]);
    let group_id = client.create_group(&String::from_str(&env, "Test Group"), &members);

    // user1 pays 300
    env.mock_all_auths();
    let desc_dinner = String::from_str(&env, "Dinner");
    client.add_expense(&group_id, &300i128, &user1, &desc_dinner);

    // user2 owes user1 100, user3 owes user1 100
    assert_eq!(client.get_balance(&group_id, &user2, &user1), 100i128);
    assert_eq!(client.get_balance(&group_id, &user3, &user1), 100i128);
    assert_eq!(client.get_balance(&group_id, &user1, &user2), 0i128);

    // user2 pays 300
    let desc_lunch = String::from_str(&env, "Lunch");
    client.add_expense(&group_id, &300i128, &user2, &desc_lunch);

    // user1 owes user2 100 (partially Offset by user2 owing user1 100)
    assert_eq!(client.get_balance(&group_id, &user1, &user2), 0i128);
    assert_eq!(client.get_balance(&group_id, &user2, &user1), 0i128);
    assert_eq!(client.get_balance(&group_id, &user3, &user2), 100i128);
    assert_eq!(client.get_balance(&group_id, &user3, &user1), 100i128);

    // Settle debt: user3 pays user1 50
    client.settle_debt(&group_id, &user3, &user1, &50i128);
    assert_eq!(client.get_balance(&group_id, &user3, &user1), 50i128);
}

#[test]
#[should_panic(expected = "HostError: Error(Contract, #4)")]
fn test_not_member_cannot_add_expense() {
    let env = Env::default();
    let contract_id = env.register_contract(None, ExpenseSplitContract);
    let client = ExpenseSplitContractClient::new(&env, &contract_id);

    let user1 = Address::generate(&env);
    let user2 = Address::generate(&env);
    let intruder = Address::generate(&env);

    let members = Vec::from_array(&env, [user1.clone(), user2.clone()]);
    let group_id = client.create_group(&String::from_str(&env, "Test Group"), &members);

    env.mock_all_auths();
    let desc = String::from_str(&env, "Steal");
    client.add_expense(&group_id, &100i128, &intruder, &desc);
}
