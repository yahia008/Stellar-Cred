//! Reputation Oracle Contract
//! Admin-controlled store of credit scores (0–1000) per address.
//! Off-chain engine writes scores here; other contracts read them.

#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, symbol_short, Address, Env, Symbol};

const ADMIN: Symbol = symbol_short!("ADMIN");

#[contracttype]
pub enum DataKey {
    Score(Address),
}

#[contract]
pub struct ReputationOracle;

#[contractimpl]
impl ReputationOracle {
    pub fn initialize(env: Env, admin: Address) {
        assert!(!env.storage().instance().has(&ADMIN), "already initialized");
        env.storage().instance().set(&ADMIN, &admin);
    }

    /// Set (or update) the credit score for an address. Admin only.
    pub fn set_score(env: Env, account: Address, score: u32) {
        Self::require_admin(&env);
        assert!(score <= 1000, "score out of range");
        env.storage()
            .persistent()
            .set(&DataKey::Score(account.clone()), &score);
        env.events().publish(
            (symbol_short!("score"), symbol_short!("updated")),
            (account, score),
        );
    }

    /// Returns the score, or 0 if not yet set.
    pub fn get_score(env: Env, account: Address) -> u32 {
        env.storage()
            .persistent()
            .get(&DataKey::Score(account))
            .unwrap_or(0u32)
    }

    /// Returns true if the account meets the minimum score threshold.
    pub fn is_eligible(env: Env, account: Address, min_score: u32) -> bool {
        Self::get_score(env, account) >= min_score
    }

    fn require_admin(env: &Env) {
        let admin: Address = env.storage().instance().get(&ADMIN).expect("not initialized");
        admin.require_auth();
    }
}

// ── Tests ─────────────────────────────────────────────────────────────────────

#[cfg(test)]
mod tests {
    use super::*;
    use soroban_sdk::testutils::Address as _;
    use soroban_sdk::{Address, Env};

    fn setup() -> (Env, Address, ReputationOracleClient<'static>) {
        let env = Env::default();
        env.mock_all_auths();
        let contract_id = env.register(ReputationOracle, ());
        let client = ReputationOracleClient::new(&env, &contract_id);
        let admin = Address::generate(&env);
        client.initialize(&admin);
        (env, admin, client)
    }

    #[test]
    fn test_default_score_is_zero() {
        let (env, _admin, client) = setup();
        let user = Address::generate(&env);
        assert_eq!(client.get_score(&user), 0);
    }

    #[test]
    fn test_set_and_get_score() {
        let (env, _admin, client) = setup();
        let user = Address::generate(&env);
        client.set_score(&user, &750u32);
        assert_eq!(client.get_score(&user), 750);
    }

    #[test]
    fn test_update_score() {
        let (env, _admin, client) = setup();
        let user = Address::generate(&env);
        client.set_score(&user, &600u32);
        client.set_score(&user, &800u32);
        assert_eq!(client.get_score(&user), 800);
    }

    #[test]
    fn test_is_eligible() {
        let (env, _admin, client) = setup();
        let user = Address::generate(&env);
        client.set_score(&user, &650u32);
        assert!(client.is_eligible(&user, &500u32));
        assert!(!client.is_eligible(&user, &700u32));
    }

    #[test]
    #[should_panic(expected = "score out of range")]
    fn test_score_over_1000_panics() {
        let (env, _admin, client) = setup();
        let user = Address::generate(&env);
        client.set_score(&user, &1001u32);
    }

    #[test]
    #[should_panic(expected = "already initialized")]
    fn test_double_initialize_panics() {
        let (env, _admin, client) = setup();
        let admin2 = Address::generate(&env);
        client.initialize(&admin2);
    }
}
