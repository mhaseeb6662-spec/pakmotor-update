const Company = require('../models/Company.model');

exports.createCompany = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Company ka naam zaroori hai', data: null });
    const company = await Company.create({ name, description, userId: req.user._id });
    res.status(201).json({ success: true, message: 'Company ban gayi', data: company });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

exports.getCompanies = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const query = { userId: req.user._id };
    if (search) query.name = { $regex: search, $options: 'i' };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [companies, total] = await Promise.all([
      Company.find(query).skip(skip).limit(parseInt(limit)).sort({ createdAt: -1 }),
      Company.countDocuments(query)
    ]);

    res.json({
      success: true, message: 'Companies mil gain',
      data: { companies, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

exports.updateCompany = async (req, res) => {
  try {
    const company = await Company.findOneAndUpdate({ _id: req.params.id, userId: req.user._id }, req.body, { new: true });
    if (!company) return res.status(404).json({ success: false, message: 'Company nahi mili', data: null });
    res.json({ success: true, message: 'Company update ho gayi', data: company });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

exports.deleteCompany = async (req, res) => {
  try {
    const company = await Company.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!company) return res.status(404).json({ success: false, message: 'Company nahi mili', data: null });
    res.json({ success: true, message: 'Company delete ho gayi', data: null });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};
