const Person = require('../models/Person.model');
const { CreditHistory } = require('../models/Payment.model');

// ─── CREATE PERSON ───────────────────────────────────────────────────────────
exports.createPerson = async (req, res) => {
  try {
    const person = await Person.create({ ...req.body, userId: req.user._id });
    const populated = await person.populate('userId', 'name email');
    res.status(201).json({ success: true, message: 'Person ban gaya', data: populated });
  } catch (error) {
    console.error('Create person error:', error);
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

// ─── GET ALL PERSONS ─────────────────────────────────────────────────────────
exports.getPersons = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const query = { userId: req.user._id };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { cnic: { $regex: search, $options: 'i' } },
        { phone1: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [persons, total] = await Promise.all([
      Person.find(query).populate('userId', 'name email').skip(skip).limit(parseInt(limit)).sort({ createdAt: -1 }),
      Person.countDocuments(query)
    ]);

    res.json({
      success: true, message: 'Persons mil gaye',
      data: { persons, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

// ─── GET PERSON BY ID ────────────────────────────────────────────────────────
exports.getPersonById = async (req, res) => {
  try {
    const person = await Person.findOne({ _id: req.params.id, userId: req.user._id }).populate('userId', 'name email');
    if (!person) return res.status(404).json({ success: false, message: 'Person nahi mila', data: null });
    res.json({ success: true, message: 'Person mil gaya', data: person });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

// ─── UPDATE PERSON ───────────────────────────────────────────────────────────
exports.updatePerson = async (req, res) => {
  try {
    const person = await Person.findOneAndUpdate({ _id: req.params.id, userId: req.user._id }, req.body, { new: true });
    if (!person) return res.status(404).json({ success: false, message: 'Person nahi mila', data: null });
    res.json({ success: true, message: 'Person update ho gaya', data: person });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

// ─── DELETE PERSON ───────────────────────────────────────────────────────────
exports.deletePerson = async (req, res) => {
  try {
    const person = await Person.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!person) return res.status(404).json({ success: false, message: 'Person nahi mila', data: null });
    res.json({ success: true, message: 'Person delete ho gaya', data: null });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

// ─── UPDATE CREDIT ───────────────────────────────────────────────────────────
exports.updateCredit = async (req, res) => {
  try {
    const { personId, amount, description, type } = req.body;
    // type: 'GIVE' = humne unhe diya, 'TAKE' = unhone humse liya

    const person = await Person.findOne({ _id: personId, userId: req.user._id });
    if (!person) return res.status(404).json({ success: false, message: 'Person nahi mila', data: null });

    if (type === 'GIVE') {
      person.givingCredit = (person.givingCredit || 0) + Number(amount);
    } else {
      person.takingCredit = (person.takingCredit || 0) + Number(amount);
    }
    await person.save();

    await CreditHistory.create({ userId: req.user._id, personId, type, amount: Number(amount), description });

    res.json({ success: true, message: 'Credit update ho gaya', data: person });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

// ─── CREDIT HISTORY ──────────────────────────────────────────────────────────
exports.getCreditHistory = async (req, res) => {
  try {
    const { personId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [history, total] = await Promise.all([
      CreditHistory.find({ personId, userId: req.user._id }).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      CreditHistory.countDocuments({ personId, userId: req.user._id })
    ]);

    res.json({
      success: true, message: 'Credit history mil gayi',
      data: { history, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};
