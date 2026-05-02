//! Credit Manager Contract — 30% complete
//! New at 30%: oracle integration via interface, events, debt cap, set_oracle.

#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short,
    Address, Env, Symbol,
};

const ADMIN: Symbol = symbol_short!("ADMIN");
const MIN_SCORE: Symbol = symbol_short!("MIN_SCORE");
const ORACLE: Symbol = symbol_short!("ORACLE");

// Maximum outstanding debt per borrower (stroops, 7 decimals → 1000 USDC)
const MAX_DEBT: i128 = 10_000_000_000;

#[contracttype]
#[derive(Clone, PartialEq, Debug)]
pub enum LoanStatus {
    Active,
    Repaid,
    Defaulted,
}

#[contracttype]
#[derive(Clone, Debug)]
pub struct Loan {
    pub borrower: Address,
    pub amount: i128,
    pub due_ledger: u32,
    pub status: LoanStatus,
}

#[contracttype]
pub enum DataKey {
    Loan(u64),
    LoanCount,
    BorrowerDebt(Address),
}

/// Thin client for calling ReputationOracle cross-contract.
fn oracle_is_eligible(env: &Env, oracle: &Address, borrower: &Address, min_score: u32) -> bool {
    use soroban_sdk::IntoVal;
    let args = soroban_sdk::vec![env, borrower.into_val(env), min_score.into_val(env)];
    env.invoke_contract::<bool>(oracle, &symbol_short!("is_elig"), args)
}

#[contract]
pub struct CreditManager;

#[contractimpl]
impl CreditManager {
    pub fn initialize(env: Env, admin: Address, min_score: u32) {
        assert!(!env.storage().instance().has(&ADMIN), "already initialized");
        env.storage().instance().set(&ADMIN, &admin);
        env.storage().instance().set(&MIN_SCORE, &min_score);
    }

    /// Register the ReputationOracle contract address. Admin only.
    pub fn set_oracle(env: Env, oracle: Address) {
        Self::require_admin(&env);
        env.storage().instance().set(&ORACLE, &oracle);
    }

    pub fn create_loan(env: Env, borrower: Address, amount: i128, duration_ledgers: u32) -> u64 {
        Self::require_admin(&env);
        assert!(amount > 0, "amount must be positive");

        // Oracle check (skipped if oracle not yet configured)
        if let Some(oracle_addr) = env.storage().instance().get::<Symbol, Address>(&ORACLE) {
            let min_score: u32 = env.storage().instance().get(&MIN_SCORE).unwrap_or(500);
            assert!(
                oracle_is_eligible(&env, &oracle_addr, &borrower, min_score),
                "credit score too low"
            );
        }

        // Per-borrower debt cap
        let current_debt: i128 = env
            .storage()
            .persistent()
            .get(&DataKey::BorrowerDebt(borrower.clone()))
            .unwrap_or(0);
        assert!(current_debt + amount <= MAX_DEBT, "debt limit exceeded");

        let id: u64 = env.storage().instance().get(&DataKey::LoanCount).unwrap_or(0u64) + 1;

        let loan = Loan {
            borrower: borrower.clone(),
            amount,
            due_ledger: env.ledger().sequence() + duration_ledgers,
            status: LoanStatus::Active,
        };

        env.storage().persistent().set(&DataKey::Loan(id), &loan);
        env.storage().instance().set(&DataKey::LoanCount, &id);
        env.storage()
            .persistent()
            .set(&DataKey::BorrowerDebt(borrower.clone()), &(current_debt + amount));

        env.events().publish(
            (symbol_short!("loan"), symbol_short!("created")),
            (id, borrower, amount),
        );
        id
    }

    pub fn repay(env: Env, loan_id: u64) {
        Self::require_admin(&env);
        let mut loan = Self::get_loan_internal(&env, loan_id);
        assert!(loan.status == LoanStatus::Active, "loan not active");
        loan.status = LoanStatus::Repaid;
        Self::reduce_debt(&env, &loan.borrower, loan.amount);
        env.storage().persistent().set(&DataKey::Loan(loan_id), &loan);
        env.events()
            .publish((symbol_short!("loan"), symbol_short!("repaid")), loan_id);
    }

    pub fn default_loan(env: Env, loan_id: u64) {
        Self::require_admin(&env);
        let mut loan = Self::get_loan_internal(&env, loan_id);
        assert!(loan.status == LoanStatus::Active, "loan not active");
        loan.status = LoanStatus::Defaulted;
        Self::reduce_debt(&env, &loan.borrower, loan.amount);
        env.storage().persistent().set(&DataKey::Loan(loan_id), &loan);
        env.events()
            .publish((symbol_short!("loan"), symbol_short!("defaulted")), loan_id);
    }

    pub fn get_loan(env: Env, loan_id: u64) -> Loan {
        Self::get_loan_internal(&env, loan_id)
    }

    pub fn loan_count(env: Env) -> u64 {
        env.storage().instance().get(&DataKey::LoanCount).unwrap_or(0)
    }

    pub fn borrower_debt(env: Env, borrower: Address) -> i128 {
        env.storage()
            .persistent()
            .get(&DataKey::BorrowerDebt(borrower))
            .unwrap_or(0)
    }

    fn require_admin(env: &Env) {
        let admin: Address = env.storage().instance().get(&ADMIN).expect("not initialized");
        admin.require_auth();
    }

    fn get_loan_internal(env: &Env, loan_id: u64) -> Loan {
        env.storage()
            .persistent()
            .get(&DataKey::Loan(loan_id))
            .expect("loan not found")
    }

    fn reduce_debt(env: &Env, borrower: &Address, amount: i128) {
        let debt: i128 = env
            .storage()
            .persistent()
            .get(&DataKey::BorrowerDebt(borrower.clone()))
            .unwrap_or(0);
        env.storage()
            .persistent()
            .set(&DataKey::BorrowerDebt(borrower.clone()), &(debt - amount).max(0));
    }
}

// ── Tests ─────────────────────────────────────────────────────────────────────

#[cfg(test)]
mod tests {
    use super::*;
    use soroban_sdk::testutils::Address as _;
    use soroban_sdk::{Address, Env};

    fn setup() -> (Env, Address, CreditManagerClient<'static>) {
        let env = Env::default();
        env.mock_all_auths();
        let id = env.register(CreditManager, ());
        let client = CreditManagerClient::new(&env, &id);
        let admin = Address::generate(&env);
        client.initialize(&admin, &500u32);
        (env, admin, client)
    }

    #[test]
    fn test_initialize() {
        let (_env, _admin, client) = setup();
        assert_eq!(client.loan_count(), 0);
    }

    #[test]
    #[should_panic(expected = "already initialized")]
    fn test_double_initialize_panics() {
        let (env, _admin, client) = setup();
        client.initialize(&Address::generate(&env), &500u32);
    }

    #[test]
    fn test_create_loan_tracks_debt() {
        let (env, _admin, client) = setup();
        let borrower = Address::generate(&env);
        let id = client.create_loan(&borrower, &1000i128, &100u32);
        assert_eq!(id, 1);
        assert_eq!(client.get_loan(&id).status, LoanStatus::Active);
        assert_eq!(client.borrower_debt(&borrower), 1000);
    }

    #[test]
    fn test_repay_clears_debt() {
        let (env, _admin, client) = setup();
        let borrower = Address::generate(&env);
        let id = client.create_loan(&borrower, &500i128, &50u32);
        client.repay(&id);
        assert_eq!(client.get_loan(&id).status, LoanStatus::Repaid);
        assert_eq!(client.borrower_debt(&borrower), 0);
    }

    #[test]
    fn test_default_clears_debt() {
        let (env, _admin, client) = setup();
        let borrower = Address::generate(&env);
        let id = client.create_loan(&borrower, &500i128, &50u32);
        client.default_loan(&id);
        assert_eq!(client.get_loan(&id).status, LoanStatus::Defaulted);
        assert_eq!(client.borrower_debt(&borrower), 0);
    }

    #[test]
    #[should_panic(expected = "debt limit exceeded")]
    fn test_debt_cap_enforced() {
        let (env, _admin, client) = setup();
        let borrower = Address::generate(&env);
        client.create_loan(&borrower, &MAX_DEBT, &50u32);
        client.create_loan(&borrower, &1i128, &50u32);
    }

    #[test]
    #[should_panic(expected = "loan not active")]
    fn test_repay_already_repaid_panics() {
        let (env, _admin, client) = setup();
        let borrower = Address::generate(&env);
        let id = client.create_loan(&borrower, &500i128, &50u32);
        client.repay(&id);
        client.repay(&id);
    }

    #[test]
    #[should_panic(expected = "amount must be positive")]
    fn test_zero_amount_panics() {
        let (env, _admin, client) = setup();
        let borrower = Address::generate(&env);
        client.create_loan(&borrower, &0i128, &50u32);
    }
}
