// utils.js

/**
 * Validates an address string.
 * @param {string} address - The address to validate.
 * @returns {boolean} - Returns true if valid, false otherwise.
 */
function validateAddress(address) {
    // Simple validation logic - just an example
    return typeof address === 'string' && address.length > 0;
}

/**
 * Parses an address string into its components.
 * @param {string} address - The address to parse.
 * @returns {Object} - An object containing parsed components.
 */
function parseAddress(address) {
    // Parsing logic example
    const components = address.split(',');
    return {
        street: components[0] || '',
        city: components[1] || '',
        state: components[2] || '',
        postalCode: components[3] || '',
    };
}

/**
 * Formats an address object into a string.
 * @param {Object} addressComponents - Object containing address components.
 * @returns {string} - The formatted address string.
 */
function formatAddress(addressComponents) {
    return `${addressComponents.street}, ${addressComponents.city}, ${addressComponents.state} ${addressComponents.postalCode}`;
}

/**
 * Calculates the distance between two geographic points.
 * @param {Object} pointA - The first point { lat, lng }.
 * @param {Object} pointB - The second point { lat, lng }.
 * @returns {number} - The distance in kilometers.
 */
function calculateDistance(pointA, pointB) {
    const R = 6371; // Radius of the Earth in km
    const dLat = (pointB.lat - pointA.lat) * (Math.PI / 180);
    const dLng = (pointB.lng - pointA.lng) * (Math.PI / 180);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(pointA.lat * (Math.PI / 180)) * Math.cos(pointB.lat * (Math.PI / 180)) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
}

// Exporting functions
module.exports = {
    validateAddress,
    parseAddress,
    formatAddress,
    calculateDistance
};