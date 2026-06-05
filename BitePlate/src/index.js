const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerJsDoc = require('swagger-jsdoc');
const apiRoutes = require('./routes/api');

const app = express();
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

const path = require('path');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');

// Serve static files from 'public' directory
app.use(express.static(path.join(__dirname, '../public')));

// Load all API routes under /api prefix
app.use('/api', apiRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

// Swagger Configuration
const swaggerOptions = {
    swaggerDefinition: {
        openapi: '3.0.0',
        info: {
            title: 'BitePlate API',
            version: '1.0.0',
            description: 'BitePlate Smart Restaurant Management System API Documentations',
        },
        servers: [
            {
                url: 'http://localhost:3000',
            },
        ],
    },
    apis: ['./src/routes/*.js'], // JSDoc commentlarni shu fayllardan qidiradi
};

const swaggerDocs = swaggerJsDoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`BitePlate API is running on http://localhost:${PORT}`);
});
