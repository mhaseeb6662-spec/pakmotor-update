const mongoose = require('mongoose');

// ─── BANK ACCOUNT ────────────────────────────────────────────────────────────
const bankAccountSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  bankName: { type: String, required: true, trim: true },
  accountType: { type: String, trim: true },
  accountNumber: { type: String, trim: true },
  currentBalance: { type: Number, default: 0 },
  cashIn: { type: Number, default: 0 },
  cashOut: { type: Number, default: 0 },
}, { timestamps: true });

// ─── POCKET CASH ─────────────────────────────────────────────────────────────
const pocketCashSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  currentBalance: { type: Number, default: 0 },
  cashIn: { type: Number, default: 0 },
  cashOut: { type: Number, default: 0 },
}, { timestamps: true });

// ─── TRANSACTION HISTORY ─────────────────────────────────────────────────────
const transactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  accountModel: { type: String, enum: ['BankAccount', 'PocketCashAccount'], required: true },
  accountId: { type: mongoose.Schema.Types.ObjectId },
  accountName: { type: String },
  transactionType: { type: String, enum: ['cashIn', 'cashOut'], required: true },
  amount: { type: Number, required: true },
  reason: { type: String },
  source: { type: String },
}, { timestamps: true });

// ─── CREDIT HISTORY ───────────────────────────────────────────────────────────
const creditHistorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
  type: { type: String, enum: ['GIVE', 'TAKE'], required: true },
  amount: { type: Number, required: true },
  description: { type: String },
}, { timestamps: true });

const BankAccount = mongoose.model('BankAccount', bankAccountSchema);
const PocketCash = mongoose.model('PocketCashAccount', pocketCashSchema);
const Transaction = mongoose.model('Transaction', transactionSchema);
const CreditHistory = mongoose.model('CreditHistory', creditHistorySchema);

module.exports = { BankAccount, PocketCash, Transaction, CreditHistory };
