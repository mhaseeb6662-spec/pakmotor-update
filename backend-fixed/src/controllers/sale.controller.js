const Sale = require('../models/Sale.model');
const Purchase = require('../models/Purchase.model');

// ─── CREATE SALE ─────────────────────────────────────────────────────────────
exports.createSale = async (req, res) => {
  try {
    console.log('📦 Sale create request:', JSON.stringify(req.body, null, 2));

    const { car, buyer, witness, date, amount, paymentDetails, ...rest } = req.body;

    // ── Validation ────────────────────────────────────────────────────────────
    if (!date) return res.status(400).json({ success: false, message: 'Date zaroori hai', data: null });
    if (!amount) return res.status(400).json({ success: false, message: 'Amount zaroori hai', data: null });
    if (!buyer?.id) return res.status(400).json({ success: false, message: 'Buyer zaroori hai', data: null });
    if (!car?.id) return res.status(400).json({ success: false, message: 'Car zaroori hai', data: null });

    // ── Normalize paymentDetails ──────────────────────────────────────────────
    // Frontend 'type' bhejta hai, model mein dono 'type' aur 'paymentType' store karo
    const normalizedPayment = paymentDetails ? {
      ...paymentDetails,
      paymentType: paymentDetails.paymentType || paymentDetails.type || 'full',
      type: paymentDetails.type || paymentDetails.paymentType || 'full',
      paidAmount: paymentDetails.paidAmount || paymentDetails.receivedAmount || 0,
      receivedAmount: paymentDetails.receivedAmount || paymentDetails.paidAmount || 0,
      remainingAmount: paymentDetails.remainingAmount || 0,
      paymentStatus: paymentDetails.paymentStatus || 
        (paymentDetails.remainingAmount > 0 ? 'partial' : 'paid'),
    } : { paymentType: 'full', type: 'full', paymentStatus: 'paid', receivedAmount: amount, paidAmount: amount, remainingAmount: 0 };

    const saleData = {
      ...rest,
      userId: req.user._id,
      date: new Date(date),
      buyer,
      witness: witness || {},
      car,
      amount: Number(amount),
      paymentDetails: normalizedPayment,
    };

    const sale = await Sale.create(saleData);

    // ── Car ko sold mark karo ─────────────────────────────────────────────────
    if (car?.id) {
      await Purchase.findByIdAndUpdate(car.id, { isSold: true });
      console.log('✅ Car marked as sold:', car.id);
    }

    console.log('✅ Sale saved to MongoDB:', sale._id);
    res.status(201).json({ success: true, message: 'Gaadi bik gayi! Sale save ho gayi MongoDB mein ✅', data: sale });
  } catch (error) {
    console.error('❌ Create sale error:', error.message);
    console.error('Full error:', error);
    res.status(500).json({ success: false, message: error.message, data: error.message });
  }
};

// ─── GET ALL SALES ───────────────────────────────────────────────────────────
exports.getSales = async (req, res) => {
  try {
    const { page = 1, limit = 10, buyerName, serialNo, paymentType, paymentStatus, startDate, endDate } = req.query;
    const query = { userId: req.user._id };

    if (buyerName) query['buyer.name'] = { $regex: buyerName, $options: 'i' };
    if (serialNo) query['car.serialNo'] = { $regex: serialNo, $options: 'i' };
    if (paymentType) query['paymentDetails.paymentType'] = paymentType;
    if (paymentStatus) query['paymentDetails.paymentStatus'] = paymentStatus;

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [sales, total] = await Promise.all([
      Sale.find(query)
        .populate('buyer.id', 'name phone1 address')
        .populate('witness.id', 'name phone1 address')
        .skip(skip).limit(parseInt(limit)).sort({ createdAt: -1 }),
      Sale.countDocuments(query)
    ]);

    res.json({
      success: true, message: 'Sales mil gain',
      data: {
        sales,
        pagination: {
          page: parseInt(page), limit: parseInt(limit),
          total, totalPages: Math.ceil(total / parseInt(limit)),
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

// ─── GET SALE BY ID ──────────────────────────────────────────────────────────
exports.getSaleById = async (req, res) => {
  try {
    const sale = await Sale.findOne({ _id: req.params.id, userId: req.user._id })
      .populate('buyer.id', 'name phone1 address')
      .populate('witness.id', 'name phone1 address');
    if (!sale) return res.status(404).json({ success: false, message: 'Sale nahi mili', data: null });
    res.json({ success: true, message: 'Sale mil gayi', data: sale });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

// ─── UPDATE SALE ─────────────────────────────────────────────────────────────
exports.updateSale = async (req, res) => {
  try {
    const sale = await Sale.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: false }
    );
    if (!sale) return res.status(404).json({ success: false, message: 'Sale nahi mili', data: null });
    res.json({ success: true, message: 'Sale update ho gayi', data: sale });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

// ─── DELETE SALE ─────────────────────────────────────────────────────────────
exports.deleteSale = async (req, res) => {
  try {
    const sale = await Sale.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!sale) return res.status(404).json({ success: false, message: 'Sale nahi mili', data: null });
    if (sale.car?.id) {
      await Purchase.findByIdAndUpdate(sale.car.id, { isSold: false });
    }
    res.json({ success: true, message: 'Sale delete ho gayi', data: null });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};
