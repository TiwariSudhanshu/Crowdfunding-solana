import * as anchor from "@coral-xyz/anchor";
import { Program, web3, AnchorProvider, BN } from "@coral-xyz/anchor";
import { Crowdfunding } from "../target/types/crowdfunding"; 
import chai, { expect } from "chai";
import chaiAsPromised from "chai-as-promised";

chai.use(chaiAsPromised);

const { SystemProgram, Keypair, PublicKey } = web3;

describe("crowdfunding", () => {
  const provider = AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.Crowdfunding as Program<Crowdfunding>;

  const creator = Keypair.generate();
  const donorA = Keypair.generate();
  const donorB = Keypair.generate();

  const title = "Eco Water Filters";
  const title2 = "Second Campaign"; // Different title for separate test
  const description = "Getting clean water to rural schools.";
  const goalLamports = new BN(web3.LAMPORTS_PER_SOL / 2); // 0.5 SOL
  const smallGoal = new BN(100_000_000); // 0.1 SOL for the test that should fail

  const now = Math.floor(Date.now() / 1000);
  const deadline = new BN(now + 60); // 1 minute from now

  let campaignPda: PublicKey, campaignBump: number;
  let vaultPda: PublicKey, vaultBump: number;
  
  // Second campaign for the "goal not reached" test
  let campaign2Pda: PublicKey, campaign2Bump: number;
  let vault2Pda: PublicKey, vault2Bump: number;

  async function airdrop(pubkey: PublicKey, sol = 2) {
    const sig = await provider.connection.requestAirdrop(
      pubkey,
      sol * web3.LAMPORTS_PER_SOL
    );
    await provider.connection.confirmTransaction(sig, "confirmed");
  }

  before(async () => {
    // Airdrop some SOL to test accounts
    await airdrop(creator.publicKey, 3);
    await airdrop(donorA.publicKey, 3);
    await airdrop(donorB.publicKey, 3);

    // Derive the PDAs for main campaign and vault
    [campaignPda, campaignBump] = PublicKey.findProgramAddressSync(
      [Buffer.from("campaign"), creator.publicKey.toBuffer(), Buffer.from(title)],
      program.programId
    );

    [vaultPda, vaultBump] = PublicKey.findProgramAddressSync(
      [Buffer.from("vault"), creator.publicKey.toBuffer(), Buffer.from(title)],
      program.programId
    );

    // Derive PDAs for second campaign (for goal not reached test)
    [campaign2Pda, campaign2Bump] = PublicKey.findProgramAddressSync(
      [Buffer.from("campaign"), creator.publicKey.toBuffer(), Buffer.from(title2)],
      program.programId
    );

    [vault2Pda, vault2Bump] = PublicKey.findProgramAddressSync(
      [Buffer.from("vault"), creator.publicKey.toBuffer(), Buffer.from(title2)],
      program.programId
    );
  });

  it("fails to create when deadline is in the past", async () => {
    const past = new BN(now - 10);
    await expect(
      program.methods
        .createCampaign("Bad", "Nope", new BN(1), past)
        .accounts({
          campaign: campaignPda,
          vault: vaultPda,
          creator: creator.publicKey,
          systemProgram: SystemProgram.programId,
        })
        .signers([creator])
        .rpc()
    ).to.be.rejected;
  });

  it("creates a campaign", async () => {
    await program.methods
      .createCampaign(title, description, goalLamports, deadline)
      .accounts({
        campaign: campaignPda,
        vault: vaultPda,
        creator: creator.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([creator])
      .rpc();

    const data = await program.account.campaign.fetch(campaignPda);
    expect(data).to.exist;
    expect(data.title).to.equal(title);
  });

  it("donates from donorA", async () => {
    const amount = new BN(150_000_000); // 0.15 SOL
    await program.methods
      .donate(amount)
      .accounts({
        campaign: campaignPda,
        vault: vaultPda,
        donor: donorA.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([donorA])
      .rpc();

    const data = await program.account.campaign.fetch(campaignPda);
    expect(data.raised.gte(amount)).to.be.true;
  });

  it("top up with donorB to reach goal", async () => {
    const amount = new BN(350_000_000); // 0.35 SOL
    await program.methods
      .donate(amount)
      .accounts({
        campaign: campaignPda,
        vault: vaultPda,
        donor: donorB.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([donorB])
      .rpc();

    const data = await program.account.campaign.fetch(campaignPda);
    expect(data.raised.gte(goalLamports)).to.be.true;
  });

  it("fails withdraw when not creator", async () => {
    await expect(
      program.methods
        .withdraw()
        .accounts({
          campaign: campaignPda,
          vault: vaultPda,
          creator: donorA.publicKey, // not the real creator
        })
        .signers([donorA])
        .rpc()
    ).to.be.rejected;
  });

  it("fails withdraw when goal not reached", async () => {
    // Create a separate campaign with small goal that won't be reached
    await program.methods
      .createCampaign(title2, description, smallGoal, deadline)
      .accounts({
        campaign: campaign2Pda,
        vault: vault2Pda,
        creator: creator.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([creator])
      .rpc();

    // Try to withdraw from campaign that hasn't reached goal
    await expect(
      program.methods
        .withdraw()
        .accounts({
          campaign: campaign2Pda,
          vault: vault2Pda,
          creator: creator.publicKey,
        })
        .signers([creator])
        .rpc()
    ).to.be.rejected;
  });

  it("withdraws to creator (success)", async () => {
    const before = await provider.connection.getBalance(creator.publicKey);

    // Check vault balance before withdrawal
    const vaultInfo = await provider.connection.getAccountInfo(vaultPda);
    
    const rentExempt = await provider.connection.getMinimumBalanceForRentExemption(
      vaultInfo?.data.length || 0
    );


    await program.methods
      .withdraw()
      .accounts({
        campaign: campaignPda,
        vault: vaultPda,
        creator: creator.publicKey,
      })
      .signers([creator])
      .rpc();

    const after = await provider.connection.getBalance(creator.publicKey);
    expect(after).to.be.greaterThan(before);
  });
});