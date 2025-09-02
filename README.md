# Project Description

**Deployed Frontend URL:** https://crowdfunding-solana-zeta.vercel.app/ 
---
**Solana Program ID:** 69C81zKa4cbk9oCNYPys2AV5NCAvQntxGT641o1zWRig

---

## Project Overview

### Description
This is a **decentralized crowdfunding dApp** built on **Solana** using the **Anchor framework**.  
The application allows anyone to create fundraising campaigns, where contributors can donate SOL, and campaign creators can withdraw funds after reaching their goals.  

The project demonstrates **end-to-end dApp development** with a simple and intuitive flow:
- Users can browse all campaigns.
- Creators can launch new campaigns.
- Donors can support campaigns.
- Creators can withdraw funds securely.

### Key Features
- **Campaign Creation:** Users can create new campaigns by providing a title, description, goal amount, and deadline.  
- **Campaign Listing:** All active campaigns are displayed on the home page.  
- **Campaign Detail Page:** View campaign details, donation progress, and contribute directly.  
- **My Campaigns:** Wallet owners can see campaigns they created, along with an option to withdraw funds.  
- **Donations:** Anyone can donate SOL to campaigns.  
- **Withdrawals:** Campaign creators can withdraw funds once campaigns have received donations.  

---

## How to Use the dApp

1. **Connect Wallet**  
   - Use Phantom or any Solana-compatible wallet to connect.  

2. **Browse Campaigns**  
   - The homepage lists all active campaigns.  

3. **Create a Campaign**  
   - Navigate to the **Create Page**, fill out details (title, description, goal, deadline), and submit.  

4. **Donate to a Campaign**  
   - Open a campaign’s detail page and click **Donate** to contribute SOL.  

5. **Withdraw (for Creators)**  
   - On the **My Campaigns Page**, creators can withdraw funds from their campaigns.  

---

## Program Architecture

### PDA Usage
Program Derived Addresses (PDAs) are used to uniquely identify campaign accounts.  
The PDA ensures that each campaign is linked to its creator and title.  

**PDAs Used:**
- **Campaign PDA:**  
  - **Seeds:** `[b"campaign", creator_pubkey, title_bytes]`  
  - **Purpose:** Ensures each campaign is unique to the creator and campaign title.  

### Program Instructions

**Instructions Implemented:**
- **Create Campaign:**  
  Initializes a new campaign account with metadata (title, description, goal, deadline).  

- **Donate:**  
  Transfers SOL from a donor to the campaign account. Updates campaign’s balance.  

- **Withdraw:**  
  Allows the campaign creator to withdraw funds from their campaign.  

### Account Structure

```rust
#[account]
pub struct Campaign {
    pub creator: Pubkey,
    pub goal: u64,
    pub raised: u64,
    pub deadline: i64,
    pub title: String,
    pub description: String,
    pub bump: u8,
}
```
## Testing

### Test Coverage

We implemented an Anchor-based Mocha/Chai test suite to cover both **happy paths** and **failure scenarios** for the crowdfunding program.

**Happy Path Tests:**
- **Create Campaign:** Successfully creates a campaign with valid parameters.
- **Donate:** Donors can contribute SOL to a campaign, and the `raised` amount updates correctly.
- **Multiple Donations:** Multiple donors can contribute and collectively reach the funding goal.
- **Withdraw (Creator):** Campaign creator can withdraw funds once the goal has been reached.

**Unhappy Path Tests:**
- **Create with Past Deadline:** Rejects attempts to create a campaign where `deadline < now`.
- **Withdraw by Non-Creator:** Rejects withdrawals attempted by anyone other than the campaign creator.
- **Withdraw Before Goal Reached:** Rejects withdrawals from campaigns that have not yet reached their funding goal.
- **Zero/Invalid Donations:** Rejects invalid donations such as `amount <= 0`.

### Running Tests

The tests use **Mocha**, **Chai**, and the **Anchor testing framework**.

```bash
# Run all tests
anchor test
```

### Additional Notes for Evaluators

This project is intended as a minimal, working crowdfunding dApp.

It demonstrates core Solana concepts such as PDAs, account management, and cross-program invocations.

The frontend is implemented in React/Next.js with Solana Wallet Adapter integration.
