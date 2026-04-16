const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const { validateAddress, isCompleteAddress } = require('./utils/addressValidator');

const app = express();
const port = Number(process.env.PORT) || 8000;

// ---------------------------------------------------------------------------
// Security middleware
// ---------------------------------------------------------------------------

// Drop the default `X-Powered-By: Express` fingerprint.
app.disable('x-powered-by');

// Standard security headers (CSP, X-Frame-Options, HSTS when served over TLS,
// etc.). See https://helmetjs.github.io/.
app.use(helmet());

// Restrict CORS to an explicit allow-list. An empty / unset CORS_ORIGINS means
// same-origin only, which is a safer default than `*`.
const allowedOrigins = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(
    cors({
        origin(origin, callback) {
            // Allow non-browser clients (curl, server-to-server) which do not
            // send an Origin header.
            if (!origin) return callback(null, true);
            if (allowedOrigins.includes(origin)) return callback(null, true);
            return callback(new Error('Origin not allowed by CORS'));
        },
        methods: ['GET', 'POST'],
        credentials: false,
    })
);

// Bound request body size to mitigate DoS via large payloads. Addresses are
// short strings, so 10kb is generous.
app.use(express.json({ limit: '10kb' }));

// Basic rate limiting per IP to mitigate brute-force / scraping.
app.use(
    '/api/',
    rateLimit({
        windowMs: 60 * 1000,
        max: 60,
        standardHeaders: true,
        legacyHeaders: false,
    })
);

// Optional shared-secret authentication. When API_KEY is configured, every
// /api/* request must present it via the `x-api-key` header. This is a small
// defence-in-depth control until a real auth system is added.
const requiredApiKey = process.env.API_KEY;
if (requiredApiKey) {
    app.use('/api/', (req, res, next) => {
        const provided = req.get('x-api-key');
        if (provided && provided === requiredApiKey) return next();
        return res.status(401).json({ error: 'Unauthorized' });
    });
}

// ---------------------------------------------------------------------------
// Input validation helpers
// ---------------------------------------------------------------------------

const MAX_ADDRESS_LENGTH = 500;

function extractAddress(body) {
    if (!body || typeof body !== 'object') return null;
    const { address } = body;
    if (typeof address !== 'string') return null;
    const trimmed = address.trim();
    if (trimmed.length === 0 || trimmed.length > MAX_ADDRESS_LENGTH) return null;
    return trimmed;
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

app.post('/api/validate', (req, res) => {
    const address = extractAddress(req.body);
    if (address === null) {
        return res.status(400).json({ error: 'Invalid or missing "address" field' });
    }
    return res.json({
        valid: validateAddress(address),
        complete: isCompleteAddress(address),
    });
});

app.post('/api/parse', (req, res) => {
    const address = extractAddress(req.body);
    if (address === null) {
        return res.status(400).json({ error: 'Invalid or missing "address" field' });
    }
    return res.json({ address, parsed: null });
});

app.post('/api/format', (req, res) => {
    const address = extractAddress(req.body);
    if (address === null) {
        return res.status(400).json({ error: 'Invalid or missing "address" field' });
    }
    return res.json({ address, formatted: address });
});

app.get('/api/geocode', (req, res) => {
    const { address } = req.query;
    if (typeof address !== 'string' || address.trim().length === 0 || address.length > MAX_ADDRESS_LENGTH) {
        return res.status(400).json({ error: 'Invalid or missing "address" query parameter' });
    }
    return res.json({ address: address.trim(), location: null });
});

// Generic error handler — never leak stack traces to clients.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, _next) => {
    if (err && err.message === 'Origin not allowed by CORS') {
        return res.status(403).json({ error: 'Origin not allowed' });
    }
    // Log server-side, respond with a generic message.
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
});

if (require.main === module) {
    app.listen(port, () => {
        console.log(`Server running at http://localhost:${port}`);
    });
}

module.exports = app;
