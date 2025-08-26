use anchor_lang::prelude::*;
use anchor_lang::system_program::{self, Transfer};

declare_id!("69C81zKa4cbk9oCNYPys2AV5NCAvQntxGT641o1zWRig");

#[program]
pub mod crowdfunding {
    use super::*;

    pub fn create_campaign(
        ctx: Context<CreateCampaign>,
        title: String,
        description: String,
        goal: u64,
        deadline: i64,
    ) -> Result<()> {
        require!(title.len() <= Campaign::TITLE_MAX, CampaignError::TitleTooLong);
        require!(description.len() <= Campaign::DESC_MAX, CampaignError::DescriptionTooLong);

        let now = Clock::get()?.unix_timestamp;
        require!(deadline > now, CampaignError::DeadlineInPast);

        let campaign = &mut ctx.accounts.campaign;
        campaign.creator = ctx.accounts.creator.key();
        campaign.title = title;
        campaign.description = description;
        campaign.goal = goal;
        campaign.raised = 0;
        campaign.deadline = deadline;
        campaign.bump = ctx.bumps.campaign;

        let vault = &mut ctx.accounts.vault;
        vault.bump = ctx.bumps.vault;

        emit!(CampaignCreated {
            campaign: campaign.key(),
            creator: campaign.creator,
            goal,
            deadline
        });

        Ok(())
    }

    pub fn donate(ctx: Context<Donate>, amount: u64) -> Result<()> {
        let now = Clock::get()?.unix_timestamp;
        let campaign = &mut ctx.accounts.campaign;

        require!(now <= campaign.deadline, CampaignError::CampaignExpired);
        require!(amount > 0, CampaignError::ZeroAmount);

        // Transfer SOL to vault instead of campaign account
        let cpi_ctx = CpiContext::new(
            ctx.accounts.system_program.to_account_info(),
            Transfer {
                from: ctx.accounts.donor.to_account_info(),
                to: ctx.accounts.vault.to_account_info(),
            },
        );
        system_program::transfer(cpi_ctx, amount)?;

        campaign.raised = campaign.raised.checked_add(amount).ok_or(CampaignError::MathOverflow)?;

        emit!(DonationReceived {
            campaign: campaign.key(),
            donor: ctx.accounts.donor.key(),
            amount
        });

        Ok(())
    }

     pub fn withdraw(ctx: Context<Withdraw>) -> Result<()> {
        let campaign = &ctx.accounts.campaign;

        require_keys_eq!(ctx.accounts.creator.key(), campaign.creator, CampaignError::NotCreator);
        require!(campaign.raised >= campaign.goal, CampaignError::GoalNotReached);

        let vault_ai = ctx.accounts.vault.to_account_info();
        let creator_ai = ctx.accounts.creator.to_account_info();
        
        let data_len = vault_ai.data_len();
        let rent_min = Rent::get()?.minimum_balance(data_len);
        let available = **vault_ai.lamports.borrow() - rent_min;
        require!(available > 0, CampaignError::NothingToWithdraw);

        // Direct lamport transfer
        **vault_ai.lamports.borrow_mut() -= available;
        **creator_ai.lamports.borrow_mut() += available;

        emit!(FundsWithdrawn {
            campaign: campaign.key(),
            to: ctx.accounts.creator.key(),
            amount: available
        });

        Ok(())
    }
}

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

impl Campaign {
    pub const TITLE_MAX: usize = 64;
    pub const DESC_MAX: usize = 512;
    pub const MAX_SIZE: usize =
        32 + 8 + 8 + 8 + (4 + Self::TITLE_MAX) + (4 + Self::DESC_MAX) + 1;
}

#[account]
pub struct Vault {
    pub bump: u8,
}

#[derive(Accounts)]
#[instruction(title: String)]
pub struct CreateCampaign<'info> {
     #[account(mut)]
    pub creator: Signer<'info>,
    #[account(
        init,
        payer = creator,
        space = 8 + Campaign::MAX_SIZE,
        seeds = [b"campaign", creator.key().as_ref(), title.as_bytes()],
        bump,
    )]
    pub campaign: Account<'info, Campaign>,

    #[account(
        init,
        payer = creator,
        seeds = [b"vault", creator.key().as_ref(), title.as_bytes()],
        bump,
        space = 8 + 1
    )]
    pub vault: Account<'info, Vault>,

   
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Donate<'info> {
        #[account(mut)]
    pub donor: Signer<'info>,
    #[account(
        mut,
        seeds = [b"campaign", campaign.creator.as_ref(), campaign.title.as_bytes()],
        bump = campaign.bump
    )]
    pub campaign: Account<'info, Campaign>,

    #[account(
        mut,
        seeds = [b"vault", campaign.creator.as_ref(), campaign.title.as_bytes()],
        bump
    )]
    pub vault: Account<'info, Vault>,


    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Withdraw<'info> {

    #[account(mut)]
    pub creator: Signer<'info>,
    #[account(
        mut,
        seeds = [b"campaign", campaign.creator.as_ref(), campaign.title.as_bytes()],
        bump = campaign.bump
    )]
    pub campaign: Account<'info, Campaign>,

    #[account(
        mut,
        seeds = [b"vault", campaign.creator.as_ref(), campaign.title.as_bytes()],
        bump = vault.bump
    )]
    pub vault: Account<'info, Vault>,

}

#[event]
pub struct CampaignCreated {
    pub campaign: Pubkey,
    pub creator: Pubkey,
    pub goal: u64,
    pub deadline: i64,
}

#[event]
pub struct DonationReceived {
    pub campaign: Pubkey,
    pub donor: Pubkey,
    pub amount: u64,
}

#[event]
pub struct FundsWithdrawn {
    pub campaign: Pubkey,
    pub to: Pubkey,
    pub amount: u64,
}

#[error_code]
pub enum CampaignError {
    #[msg("Title exceeds max length")]
    TitleTooLong,
    #[msg("Description exceeds max length")]
    DescriptionTooLong,
    #[msg("Deadline must be in the future")]
    DeadlineInPast,
    #[msg("Campaign has expired")]
    CampaignExpired,
    #[msg("Arithmetic overflow")]
    MathOverflow,
    #[msg("Only the creator can withdraw")]
    NotCreator,
    #[msg("Goal not reached yet")]
    GoalNotReached,
    #[msg("Nothing to withdraw (only rent left)")]
    NothingToWithdraw,
    #[msg("Amount must be > 0")]
    ZeroAmount,
}
