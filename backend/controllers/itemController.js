const Item = require('../models/Item');

// Create Item
exports.createItem = async (req, res) => {
    try {
        const { title, content } = req.body;

        if (!title || !content) {
            return res.status(400).json({ error: 'Please provide title and content.' });
        }

        const newItem = new Item({
            title,
            content,
            user: req.user // from authMiddleware
        });

        const savedItem = await newItem.save();
        res.status(201).json(savedItem);
    } catch (error) {
        console.error('Create Item Error:', error);
        res.status(500).json({ error: 'Server error while creating item.' });
    }
};

// Get All Items for logged-in user
exports.getItems = async (req, res) => {
    try {
        const items = await Item.find({ user: req.user }).sort({ createdAt: -1 });
        res.json(items);
    } catch (error) {
        console.error('Get Items Error:', error);
        res.status(500).json({ error: 'Server error while fetching items.' });
    }
};

// Update Item
exports.updateItem = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, content } = req.body;

        let item = await Item.findById(id);

        if (!item) {
            return res.status(404).json({ error: 'Item not found.' });
        }

        // Check user owns the item
        if (item.user.toString() !== req.user) {
            return res.status(401).json({ error: 'User not authorized to update this item.' });
        }

        item = await Item.findByIdAndUpdate(
            id,
            { $set: { title, content } },
            { new: true }
        );

        res.json(item);
    } catch (error) {
        console.error('Update Item Error:', error);
        res.status(500).json({ error: 'Server error while updating item.' });
    }
};

// Delete Item
exports.deleteItem = async (req, res) => {
    try {
        const { id } = req.params;

        const item = await Item.findById(id);

        if (!item) {
            return res.status(404).json({ error: 'Item not found.' });
        }

        // Check user owns the item
        if (item.user.toString() !== req.user) {
            return res.status(401).json({ error: 'User not authorized to delete this item.' });
        }

        await Item.findByIdAndDelete(id);

        res.json({ message: 'Item removed successfully.' });
    } catch (error) {
        console.error('Delete Item Error:', error);
        res.status(500).json({ error: 'Server error while deleting item.' });
    }
};
