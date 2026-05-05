const CarModel = require('../models/CarModel.model');

exports.createModel = async (req, res) => {
  try {
    const { name, description, companyId } = req.body;
    if (!name || !companyId) return res.status(400).json({ success: false, message: 'Naam aur company zaroori hain', data: null });
    const model = await CarModel.create({ name, description, companyId, userId: req.user._id });
    res.status(201).json({ success: true, message: 'Model ban gaya', data: model });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

exports.getModels = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, companyId } = req.query;
    const query = { userId: req.user._id };
    if (search) query.name = { $regex: search, $options: 'i' };
    if (companyId) query.companyId = companyId;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [models, total] = await Promise.all([
      CarModel.find(query).populate('companyId', 'name').skip(skip).limit(parseInt(limit)).sort({ createdAt: -1 }),
      CarModel.countDocuments(query)
    ]);

    res.json({
      success: true, message: 'Models mil gaye',
      data: { models, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

exports.updateModel = async (req, res) => {
  try {
    const model = await CarModel.findOneAndUpdate({ _id: req.params.id, userId: req.user._id }, req.body, { new: true });
    if (!model) return res.status(404).json({ success: false, message: 'Model nahi mila', data: null });
    res.json({ success: true, message: 'Model update ho gaya', data: model });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

exports.deleteModel = async (req, res) => {
  try {
    const model = await CarModel.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!model) return res.status(404).json({ success: false, message: 'Model nahi mila', data: null });
    res.json({ success: true, message: 'Model delete ho gaya', data: null });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};
