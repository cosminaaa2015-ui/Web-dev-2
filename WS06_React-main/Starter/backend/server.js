const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();
const postsRouter = require('./routes/posts');
const app = express();
const PORT = process.env.PORT || 3000;
async function connectToDatabase() {
    if (!process.env.MONGODB_URI) {
        console.warn('MONGODB_URI is missing. Create a .env file in backend/ before testing database features.');
        return;
    }
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            dbName: 'blog'
        });
        console.log('Connected to MongoDB');
    } catch (error) {
        console.error('MongoDB connection error:', error.message);
    }
}
app.use(express.json());
// API routes
app.use('/api/posts', postsRouter);
// Unknown API routes
app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Route not found' });
});
// Serve React frontend
const frontendDir = path.join(__dirname, '../frontend/dist');
app.use(express.static(frontendDir));
// React Router fallback
app.use((req, res, next) => {
    if (req.method === 'GET') {
        return res.sendFile(path.join(frontendDir, 'index.html'));
    }
    res.status(404).json({ error: 'Route not found' });
});
// Error handling
app.use((error, req, res, next) => {
    console.error(error.stack);
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Invalid JSON' });
    }
    res.status(500).json({ error: 'Server error' });
});
connectToDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
});