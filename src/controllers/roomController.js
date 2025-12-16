const Room = require('../models/Room');

exports.create = async (req, res) => {
  const { userId, name, type, description } = req.body;
  const result = await Room.create(userId, name, type, description);
  
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  res.status(201).json(result.data);
};

exports.getAll = async (req, res) => {
  const result = await Room.getAll();
  
  if (!result.success) {
    return res.status(500).json({ error: result.error });
  }
  res.json(result.data);
};

exports.getById = async (req, res) => {
  const { id } = req.params;
  const result = await Room.getById(id);
  
  if (!result.success) {
    return res.status(404).json({ error: result.error });
  }
  res.json(result.data);
};

exports.update = async (req, res) => {
  const { id } = req.params;
  const { name, type, description } = req.body;
  const result = await Room.update(id, name, type, description);
  
  if (!result.success) {
    return res.status(404).json({ error: result.error });
  }
  res.json(result.data);
};

exports.delete = async (req, res) => {
  const { id } = req.params;
  const result = await Room.delete(id);
  
  if (!result.success) {
    return res.status(404).json({ error: result.error });
  }
  res.json({ message: 'Room deleted successfully', room: result.data });
};
