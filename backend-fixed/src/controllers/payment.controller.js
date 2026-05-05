const { BankAccount, PocketCash, Transaction } = require('../models/Payment.model');

// ─── GET BANKS ───────────────────────────────────────────────────────────────
exports.getBanks = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [banks, total] = await Promise.all([
      BankAccount.find({ userId: req.user._id }).skip(skip).limit(parseInt(limit)).sort({ createdAt: -1 }),
      BankAccount.countDocuments({ userId: req.user._id })
    ]);
    res.json({ success: true, message: 'Banks mil gaye', data: { banks, pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / parseInt(limit)) } } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

// ─── CREATE BANK ─────────────────────────────────────────────────────────────
exports.createBank = async (req, res) => {
  try {
    const { bankName, accountType, accountNumber } = req.body;
    if (!bankName) return res.status(400).json({ success: false, message: 'Bank ka naam zaroori hai', data: null });
    const bank = await BankAccount.create({ userId: req.user._id, bankName, accountType, accountNumber });
    res.status(201).json({ success: true, message: 'Bank account ban gaya', data: bank });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

// ─── DELETE BANK ─────────────────────────────────────────────────────────────
exports.deleteBank = async (req, res) => {
  try {
    const bank = await BankAccount.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!bank) return res.status(404).json({ success: false, message: 'Bank nahi mila', data: null });
    res.json({ success: true, message: 'Bank delete ho gaya', data: null });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

// ─── GET POCKET CASH ─────────────────────────────────────────────────────────
exports.getPocketCash = async (req, res) => {
  try {
    let pocket = await PocketCash.findOne({ userId: req.user._id });
    if (!pocket) pocket = await PocketCash.create({ userId: req.user._id });
    res.json({ success: true, message: 'Pocket cash mil gayi', data: pocket });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

// ─── CASH IN / OUT ───────────────────────────────────────────────────────────
exports.cashInOut = async (req, res) => {
  try {
    const { transactionType, amount, accountType, accountId, sourceOrReason } = req.body;

    if (!amount || amount <= 0) return res.status(400).json({ success: false, message: 'Amount sahi nahi', data: null });

    let account;
    let accountName;

    if (accountType === 'PocketCashAccount') {
      account = await PocketCash.findOne({ userId: req.user._id });
      if (!account) account = await PocketCash.create({ userId: req.user._id });
      accountName = 'Pocket Cash';
    } else {
      account = await BankAccount.findOne({ _id: accountId, userId: req.user._id });
      if (!account) return res.status(404).json({ success: false, message: 'Bank account nahi mila', data: null });
      accountName = account.bankName;
    }

    const numAmount = Number(amount);
    if (transactionType === 'cashIn') {
      account.currentBalance += numAmount;
      account.cashIn += numAmount;
    } else {
      if (account.currentBalance < numAmount) {
        return res.status(400).json({ success: false, message: 'Balance kam hai', data: null });
      }
      account.currentBalance -= numAmount;
      account.cashOut += numAmount;
    }
    await account.save();

    // Transaction history save karo
    await Transaction.create({
      userId: req.user._id,
      accountModel: accountType || 'BankAccount',
      accountId: account._id,
      accountName,
      transactionType,
      amount: numAmount,
      reason: transactionType === 'cashOut' ? sourceOrReason : undefined,
      source: transactionType === 'cashIn' ? sourceOrReason : undefined,
    });

    res.json({ success: true, message: `${transactionType === 'cashIn' ? 'Cash in' : 'Cash out'} ho gaya`, data: { account } });
  } catch (error) {
    console.error('Cash in/out error:', error);
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

// ─── TRANSACTION HISTORY ─────────────────────────────────────────────────────
exports.getTransactionHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10, accountType, startDate, endDate } = req.query;
    const query = { userId: req.user._id };

    if (accountType) query.accountModel = accountType;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate + 'T23:59:59');
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [transactions, total] = await Promise.all([
      Transaction.find(query).skip(skip).limit(parseInt(limit)).sort({ createdAt: -1 }),
      Transaction.countDocuments(query)
    ]);

    res.json({
      success: true, message: 'History mil gayi',
      data: { transactions, pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / parseInt(limit)) } }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};
