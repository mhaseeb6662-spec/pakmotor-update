const mongoose = require('mongoose');

const paymentEntrySchema = new mongoose.Schema({
  date: { type: Date },
  amount: { type: Number },
  method: { type: String, enum: ['cash', 'bank', ''] },
  bankName: { type: String },
  note: { type: String },
}, { _id: false });

const saleSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  buyer: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: 'Person' },
    name: { type: String }
  },
  witness: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: 'Person' },
    name: { type: String }
  },
  car: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: 'Purchase' },
    serialNo: { type: String },
    company: { type: String },
    model: { type: String },
    registration: { type: String }
  },
  extraKeys: { type: Boolean, default: false },
  documents: { type: Boolean, default: false },
  numberPlates: { type: Boolean, default: false },
  amount: { type: Number, required: true },
  note: { type: String },
  attachedDocuments: [{ type: String }],

  // ─── Payment Details ──────────────────────────────────────────────────────
  // Frontend se ye fields aate hain: type, receivedAmount, remainingAmount, installments
  paymentDetails: {
    type: { type: String },              // 'full' | 'credit' | 'installment'
    paymentType: { type: String },       // backup field
    paymentStatus: { type: String },     // 'paid' | 'partial' | 'unpaid'
    receivedAmount: { type: Number, default: 0 },
    paidAmount: { type: Number, default: 0 },
    remainingAmount: { type: Number, default: 0 },
    fullPaymentEntries: [paymentEntrySchema],
    creditEntries: [paymentEntrySchema],
    installments: [{
      amount: Number,
      date: Date,
      dueDate: Date,
      paid: { type: Boolean, default: false }
    }]
  }
}, { timestamps: true });

module.exports = mongoose.model('Sale', saleSchema);
