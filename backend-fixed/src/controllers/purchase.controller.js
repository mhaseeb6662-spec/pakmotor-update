const Purchase = require('../models/Purchase.model');

// ─── HELPER: Frontend data ko schema ke mutabiq sanitize karo ─────────────────
const sanitizePurchaseData = (data) => {
  const clean = { ...data };

  // ── serialNo: auto-generate karo agar nahi hai ──
  if (!clean.serialNo || clean.serialNo.trim() === '') {
    clean.serialNo = 'SN-' + Date.now();
  }

  // ── carModel: empty string → undefined ──
  if (!clean.carModel || clean.carModel.trim() === '') {
    clean.carModel = undefined;
  }

  // ── purchaseAmount: totalAmount se map karo ──
  if (!clean.purchaseAmount && clean.totalAmount) {
    clean.purchaseAmount = Number(clean.totalAmount) || 0;
  }

  // ── purchaseFrom: empty id → undefined (ObjectId "" fail karta hai) ──
  if (clean.purchaseFrom) {
    if (!clean.purchaseFrom.id || clean.purchaseFrom.id === '') {
      clean.purchaseFrom = { name: clean.purchaseFrom.name || '' };
    }
  }

  // ── investorPerson schema mein nahi hai — hata do ──
  delete clean.investorPerson;

  // ── witness1/witness2 → schema mein sirf ek "witness" hai ──
  // Pehle wala witness use karo
  if (clean.witness1 || clean.witness2) {
    const w = clean.witness1 || clean.witness2;
    if (w && w.id && w.id !== '') {
      clean.witness = { id: w.id, name: w.name || '' };
    } else if (w && w.name) {
      clean.witness = { name: w.name };
    }
    delete clean.witness1;
    delete clean.witness2;
  }

  // ── invoiceStatusPerson schema mein nahi hai — hata do ──
  delete clean.invoiceStatusPerson;

  // ── Schema mein nahi hain — hata do ──
  delete clean.FilerNumber;
  delete clean.pboNumber;
  delete clean.companyId;
  delete clean.vehicleStatus;
  delete clean.saleInvoice;
  delete clean.saleCertificate;
  delete clean.cnic;
  delete clean.regLetter;
  delete clean.dealerLetter;
  delete clean.transferLetter;
  delete clean.documentLocation;
  delete clean.exciseRegion;
  delete clean.exciseAgentName;
  delete clean.paymentMethod;
  delete clean.totalAmount;
  delete clean.paymentType;
  delete clean.fullPaymentEntries;
  delete clean.creditPaidAmount;
  delete clean.creditEntries;
  delete clean.dynamicFields;
  delete clean.usedCarPictures;

  return clean;
};

// ─── CREATE PURCHASE ─────────────────────────────────────────────────────────
exports.createPurchase = async (req, res) => {
  try {
    const cleanData = sanitizePurchaseData({ ...req.body, userId: req.user._id });
    const purchase = await Purchase.create(cleanData);
    res.status(201).json({ success: true, message: 'Gaadi purchase ho gayi', data: purchase });
  } catch (error) {
    console.error('Create purchase error:', error.message);
    res.status(500).json({ success: false, message: error.message, data: null });
  }
};

// ─── GET ALL PURCHASES ───────────────────────────────────────────────────────
exports.getPurchases = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, company, carModel, isNew, isSold } = req.query;
    const query = { userId: req.user._id };

    if (search) {
      query.$or = [
        { serialNo: { $regex: search, $options: 'i' } },
        { registration: { $regex: search, $options: 'i' } },
        { engineNumber: { $regex: search, $options: 'i' } },
        { chasisNumber: { $regex: search, $options: 'i' } },
      ];
    }
    if (company) query.company = { $regex: company, $options: 'i' };
    if (carModel) query.carModel = { $regex: carModel, $options: 'i' };
    if (isNew !== undefined && isNew !== '') query.isNew = isNew === 'true';
    if (isSold !== undefined && isSold !== '') query.isSold = isSold === 'true';

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [purchases, total] = await Promise.all([
      Purchase.find(query).skip(skip).limit(parseInt(limit)).sort({ createdAt: -1 }),
      Purchase.countDocuments(query)
    ]);

    res.json({
      success: true, message: 'Purchases mil gain',
      data: {
        purchases,
        pagination: {
          page: parseInt(page), limit: parseInt(limit),
          total, pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

// ─── GET PURCHASE BY ID ──────────────────────────────────────────────────────
exports.getPurchaseById = async (req, res) => {
  try {
    const purchase = await Purchase.findOne({ _id: req.params.id, userId: req.user._id });
    if (!purchase) return res.status(404).json({ success: false, message: 'Purchase nahi mili', data: null });
    res.json({ success: true, message: 'Purchase mil gayi', data: purchase });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

// ─── UPDATE PURCHASE ─────────────────────────────────────────────────────────
exports.updatePurchase = async (req, res) => {
  try {
    const cleanData = sanitizePurchaseData({ ...req.body });
    const purchase = await Purchase.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      cleanData,
      { new: true, runValidators: false }
    );
    if (!purchase) return res.status(404).json({ success: false, message: 'Purchase nahi mili', data: null });
    res.json({ success: true, message: 'Purchase update ho gayi', data: purchase });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

// ─── DELETE PURCHASE ─────────────────────────────────────────────────────────
exports.deletePurchase = async (req, res) => {
  try {
    const purchase = await Purchase.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!purchase) return res.status(404).json({ success: false, message: 'Purchase nahi mili', data: null });
    res.json({ success: true, message: 'Purchase delete ho gayi', data: null });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};