"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Gift, Loader2, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { connectWallet } from "@/lib/web3";
import { requestRewardClaimAction, saveRewardWalletAction } from "@/server/actions";

type RewardClaimControlsProps = {
  walletAddress?: string;
  claimUnits: number;
  claimablePoints: number;
  claimableMaticAmount: number;
  pointsUntilNextClaim: number;
  hasPendingClaim: boolean;
  isAdmin?: boolean;
};

function shortenAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function RewardClaimControls({
  walletAddress,
  claimUnits,
  claimablePoints,
  claimableMaticAmount,
  pointsUntilNextClaim,
  hasPendingClaim,
  isAdmin,
}: RewardClaimControlsProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [isSavingWallet, setIsSavingWallet] = useState(false);

  const handleConnectWallet = async () => {
    setIsSavingWallet(true);

    try {
      const address = await connectWallet();
      if (!address) {
        toast({
          title: "Wallet not connected",
          description: "Please connect MetaMask to receive payouts.",
          variant: "destructive",
        });
        return;
      }

      const result = await saveRewardWalletAction(address);
      if (!result.success) {
        toast({
          title: "Wallet save failed",
          description: result.message,
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Payout wallet saved",
        description: result.walletAddress || result.message,
      });
      router.refresh();
    } catch (error) {
      toast({
        title: "Wallet save failed",
        description: error instanceof Error ? error.message : "Failed to save payout wallet.",
        variant: "destructive",
      });
    } finally {
      setIsSavingWallet(false);
    }
  };

  const handleClaim = () => {
    startTransition(async () => {
      const result = await requestRewardClaimAction();

      if (!result.success) {
        toast({
          title: "Claim not submitted",
          description: result.message,
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Claim submitted",
        description: result.message,
      });
      router.refresh();
    });
  };

  if (isAdmin) {
    return (
      <p className="text-xs text-muted-foreground">
        Reward claiming is available for community users only.
      </p>
    );
  }

  return (
    <div className="space-y-4 w-full">
      <div className="rounded-[16px] border border-outline-variant/10 bg-background/50 p-4">
        <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Payout Wallet</p>
        <p className="mt-1 flex items-center gap-2 text-sm font-headline tracking-wide text-on-surface">
          {walletAddress ? shortenAddress(walletAddress) : <span className="opacity-50 italic">No wallet saved yet</span>}
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row w-full mt-4">
        <Button
          type="button"
          variant="outline"
          className="sm:flex-1 h-12 rounded-full border border-primary/30 bg-background hover:bg-primary/20 hover:text-primary hover:border-primary/60 transition-all font-headline font-bold uppercase tracking-wider text-[11px] text-on-surface-variant group shadow-sm"
          onClick={handleConnectWallet}
          disabled={isSavingWallet || isPending}
        >
          {isSavingWallet ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wallet className="mr-2 h-4 w-4 text-primary/70 group-hover:text-primary transition-colors" />}
          {walletAddress ? "Update Wallet" : "Save Wallet"}
        </Button>

        <Button
          type="button"
          className="sm:flex-[1.2] h-12 rounded-full bg-gradient-to-r from-secondary to-[#c026d3] border-0 shadow-[0_10px_25px_rgba(192,38,211,0.25)] hover:shadow-[0_15px_35px_rgba(192,38,211,0.4)] hover:-translate-y-0.5 transition-all font-headline font-bold uppercase tracking-wider text-[11px] text-white disabled:opacity-50 disabled:hover:shadow-none disabled:hover:translate-y-0"
          onClick={handleClaim}
          disabled={!walletAddress || hasPendingClaim || claimUnits < 1 || isPending || isSavingWallet}
        >
          {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Gift className="mr-2 h-4 w-4" />}
          {hasPendingClaim
            ? "Claim Pending"
            : claimUnits > 0
              ? `Claim ${claimableMaticAmount.toFixed(2)} MATIC`
              : "Not Ready Yet"}
        </Button>
      </div>

      <div className="pt-2">
        {hasPendingClaim ? (
          <p className="text-[11px] font-body text-amber-500/80 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
            Your last reward request is already waiting for admin approval.
          </p>
        ) : claimUnits > 0 ? (
          <p className="text-[11px] font-body text-secondary/90 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse shadow-[0_0_10px_rgba(147,51,234,0.8)]"></span>
            <strong className="text-white">{claimablePoints} points</strong> are ready. This claim will request <strong className="text-white">{claimableMaticAmount.toFixed(2)} MATIC</strong>.
          </p>
        ) : (
          <p className="text-[11px] font-body text-on-surface-variant/60">
            Earn <strong className="text-on-surface-variant font-headline">{pointsUntilNextClaim}</strong> more point{pointsUntilNextClaim === 1 ? "" : "s"} to unlock your next reward claim.
          </p>
        )}
      </div>
    </div>
  );
}
