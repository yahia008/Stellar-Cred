//! Debt Token Contract
//! Tracks outstanding debt balances per address.
//! Admin mints on loan creation, burns on repayment/default.

#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, symbol_short, Address, Env, Symbol};

const ADMIN: Symbol = symbol_short!("ADMIN");
const SUPPLY: Symbol = symbol_short!("SUPPLY");

#[contracttype]
pub enum DataKey {
    Balance(Address),
}

#[contract]
pub struct DebtToken;

#[contractimpl]
impl DebtToken {
    pub fn initialize(env: Env, admin: Address) {
        assert!(!env.storage().instance().has(&ADMIN), "already initialized");
        env.storage().instance().set(&ADMIN, &admin);
        env.storage().instance().set(&SUPPLY, &0i128);
    }

    /// Mint debt tokens to `to` (called when a loan is created).
    pub fn mint(env: Env, to: Address, amount: i128) {
        Self::require_admin(&env);
        assert!(amount > 0, "amount must be positive");
        let bal = Self::balance_of_internal(&env, &to);
        env.storage()
            .persistent()
            .set(&DataKey::Balance(to), &(bal + amount));
        let supply: i128 = env.storage().instance().get(&SUPPLY).unwrap_or(0);
        env.storage().instance().set(&SUPPLY, &(supply + amount));
    }

    /// Burn debt tokens from `from` (called on repayment or default).
    pub fn burn(env: Env, from: Address, amount: i128) {
        Self::require_admin(&env);
        assert!(amount > 0, "amount must be positive");
        let bal = Self::balance_of_internal(&env, &from);
        assert!(bal >= amount, "insufficient debt balance");
        env.storage()
            .persistent()
            .set(&DataKey::Balance(from), &(bal - amount));
        let supply: i128 = env.storage().instance().get(&SUPPLY).unwrap_or(0);
        env.storage().instance().set(&SUPPLY, &(supply - amount));
    }

    pub fn balance_of(env: Env, account: Address) -> i128 {
        Self::balance_of_internal(&env, &account)
    }

    pub fn total_supply(env: Env) -> i128 {
        env.storage().instance().get(&SUPPLY).unwrap_or(0)
    }

    fn require_admin(env: &Env) {
        let admin: Address = env.storage().instance().get(&ADMIN).expect("not initialized");
        admin.require_auth();
    }

    fn balance_of_internal(env: &Env, account: &Address) -> i128 {
        env.storage()
            .persistent()
            .get(&DataKey::Balance(account.clone()))
            .unwrap_or(0i128)
    }
}

// ── Tests ─────────────────────────────────────────────────────────────────────

#[cfg(test)]
mod tests {
    use super::*;
    use soroban_sdk::testutils::Address as _;
    use soroban_sdk::{Address, Env};

    fn setup() -> (Env, Address, DebtTokenClient<'static>) {
        let env = Env::default();
        env.mock_all_auths();
        let contract_id = env.register(DebtToken, ());
        let client = DebtTokenClient::new(&env, &contract_id);
        let admin = Address::generate(&env);
        client.initialize(&admin);
        (env, admin, client)
    }

    #[test]
    fn test_initial_state() {
        let (env, _admin, client) = setup();
        let user = Address::generate(&env);
        assert_eq!(client.balance_of(&user), 0);
        assert_eq!(client.total_supply(), 0);
    }

    #[test]
    fn test_mint() {
        let (env, _admin, client) = setup();
        let user = Address::generate(&env);
        client.mint(&user, &1000i128);
        assert_eq!(client.balance_of(&user), 1000);
        assert_eq!(client.total_supply(), 1000);
    }

    #[test]
    fn test_burn() {
        let (env, _admin, client) = setup();
        let user = Address::generate(&env);
        client.mint(&user, &1000i128);
        client.burn(&user, &400i128);
        assert_eq!(client.balance_of(&user), 600);
        assert_eq!(client.total_supply(), 600);
    }

    #[test]
    fn test_full_burn() {
        let (env, _admin, client) = setup();
        let user = Address::generate(&env);
        client.mint(&user, &500i128);
        client.burn(&user, &500i128);
        assert_eq!(client.balance_of(&user), 0);
        assert_eq!(client.total_supply(), 0);
    }

    #[test]
    fn test_multiple_users() {
        let (env, _admin, client) = setup();
        let a = Address::generate(&env);
        let b = Address::generate(&env);
        client.mint(&a, &300i128);
        client.mint(&b, &700i128);
        assert_eq!(client.total_supply(), 1000);
        client.burn(&a, &300i128);
        assert_eq!(client.total_supply(), 700);
        assert_eq!(client.balance_of(&b), 700);
    }

    #[test]
    #[should_panic(expected = "insufficient debt balance")]
    fn test_burn_more_than_balance_panics() {
        let (env, _admin, client) = setup();
        let user = Address::generate(&env);
        client.mint(&user, &100i128);
        client.burn(&user, &200i128);
    }

    #[test]
    #[should_panic(expected = "amount must be positive")]
    fn test_mint_zero_panics() {
        let (env, _admin, client) = setup();
        let user = Address::generate(&env);
        client.mint(&user, &0i128);
    }
}
