import type { UserDto } from "./auth.types";
import type { TransactionMethod, TransactionType } from "./enum.types";
import type { RideDto } from "./ride.types";

export interface WalletTransactionDto {
  id: number;
  transactionType: TransactionType;
  transactionMethod: TransactionMethod;
  ride: RideDto | null;
  transactionId: string | null;
  timeStamp: string;
  amount: number | null;
}

export interface WalletDto {
  id: number;
  user: UserDto;
  balance: number;
  transactions: WalletTransactionDto[];
}

export interface TopUpWalletRequestDto {
  amount: number; // min 1.0
}
