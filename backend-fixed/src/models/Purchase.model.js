const mongoose = require('mongoose');

const purchaseSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  serialNo: { type: String, required: true, trim: true },
  company: { type: String, required: true, trim: true },
  carModel: { type: String, required: true, trim: true },
  engineNumber: { type: String, trim: true },
  chasisNumber: { type: String, trim: true },
  registration: { type: String, trim: true },
  isNew: { type: Boolean, default: false },
  horsePower: { type: String, trim: true },
  color: { type: String, trim: true },
  invoiceName: { type: String, trim: true },
  invoiceDate: { type: Date },
  receiveDate: { type: Date },
  invoiceReceived: { type: Boolean, default: false },
  invoiceDelivered: { type: Boolean, default: false },
  warrantyBook: { type: Boolean, default: false },
  warrantyBookDelivered: { type: Boolean, default: false },
  sphereKey: { type: Boolean, default: false },
  document: { type: Boolean, default: false },
  purchaseAmount: { type: Number, required: true },
  attachedDocuments: [{ type: String }],
  purchaseFrom: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: 'Person' },
    name: { type: String }
  },
  witness: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: 'Person' },
    name: { type: String }
  },
  note: { type: String },
  isSold: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Purchase', purchaseSchema);
