const express = require('express');
const { validateAddress, isCompleteAddress } = require('./utils/addressValidator');

const app = express();
const port = 8000;
const MAX_ADDRESS_LENGTH = 500;

// Middleware to parse JSON bodies
app.use(express.json());

// Address validation endpoint
app.post('/api/validate', (req, res) => {
    try {
        if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
            return res.status(400).json({
                valid: false,
                error: 'Request body must be a JSON object.'
            });
        }

        const { address } = req.body;

        if (address === undefined || address === null) {
            return res.status(400).json({
                valid: false,
                error: "Missing required field 'address'."
            });
        }

        if (typeof address !== 'string') {
            return res.status(400).json({
                valid: false,
                error: "Field 'address' must be a string."
            });
        }

        const trimmed = address.trim();

        if (trimmed.length === 0) {
            return res.status(400).json({
                valid: false,
                error: "Field 'address' must not be empty."
            });
        }

        if (trimmed.length > MAX_ADDRESS_LENGTH) {
            return res.status(400).json({
                valid: false,
                error: `Field 'address' must not exceed ${MAX_ADDRESS_LENGTH} characters.`
            });
        }

        const isValidFormat = validateAddress(trimmed);

        if (!isValidFormat) {
            return res.status(422).json({
                valid: false,
                address: trimmed,
                error: 'Address format is invalid.'
            });
        }

        return res.status(200).json({
            valid: true,
            address: trimmed,
            complete: isCompleteAddress(trimmed)
        });
    } catch (err) {
        console.error('Error validating address:', err);
        return res.status(500).json({
            valid: false,
            error: 'Internal server error while validating address.'
        });
    }
});

// Address parsing endpoint
app.post('/api/parse', (req, res) => {
    // Logic for address parsing
    res.send('Address parsing endpoint');
});

// Address formatting endpoint
app.post('/api/format', (req, res) => {
    // Logic for address formatting
    res.send('Address formatting endpoint');
});

// Geocoding endpoint
app.get('/api/geocode', (req, res) => {
    // Logic for geocoding
    res.send('Geocoding endpoint');
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
