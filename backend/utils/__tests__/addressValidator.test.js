const {
    validateAddress,
    isCompleteAddress,
} = require('../addressValidator');

describe('validateAddress', () => {
    describe('valid address formats', () => {
        test('accepts a typical US street address', () => {
            expect(validateAddress('123 Main St, Springfield, IL')).toBe(true);
        });

        test('accepts an address with a period', () => {
            expect(validateAddress('742 Evergreen Terrace, Apt. 3')).toBe(true);
        });

        test("accepts an address containing an apostrophe", () => {
            expect(validateAddress("1600 O'Brien Rd")).toBe(true);
        });

        test('accepts an address with a hyphen', () => {
            expect(validateAddress('221B-Baker Street')).toBe(true);
        });

        test('accepts the minimum-length (5-character) input', () => {
            expect(validateAddress('12345')).toBe(true);
        });

        test('accepts a purely alphabetic string of sufficient length', () => {
            expect(validateAddress('abcdef')).toBe(true);
        });

        test('accepts an address with commas and multiple spaces', () => {
            expect(validateAddress('10 Downing Street, London, SW1A 2AA')).toBe(true);
        });
    });

    describe('invalid address formats', () => {
        test('rejects an empty string', () => {
            expect(validateAddress('')).toBe(false);
        });

        test('rejects a string shorter than 5 characters', () => {
            expect(validateAddress('123')).toBe(false);
        });

        test('rejects a 4-character string at the boundary', () => {
            expect(validateAddress('1234')).toBe(false);
        });

        test('rejects strings containing disallowed special characters', () => {
            expect(validateAddress('123 Main St!')).toBe(false);
            expect(validateAddress('123 Main St@')).toBe(false);
            expect(validateAddress('123 Main St#')).toBe(false);
            expect(validateAddress('123 Main St$')).toBe(false);
            expect(validateAddress('123 Main St/')).toBe(false);
            expect(validateAddress('123 Main St\\')).toBe(false);
        });

        test('rejects strings containing non-ASCII unicode characters', () => {
            expect(validateAddress('北京市朝阳区')).toBe(false);
        });

        test('rejects null (coerced to "null", 4 chars, below minimum length)', () => {
            expect(validateAddress(null)).toBe(false);
        });
    });

    test('always returns a boolean', () => {
        expect(typeof validateAddress('123 Main St')).toBe('boolean');
        expect(typeof validateAddress('')).toBe('boolean');
        expect(typeof validateAddress('!!!')).toBe('boolean');
    });
});

describe('isCompleteAddress', () => {
    describe('complete addresses (length > 10)', () => {
        test('returns true for a typical full address', () => {
            expect(isCompleteAddress('123 Main St, Springfield')).toBe(true);
        });

        test('returns true for a string just over the length threshold (11 chars)', () => {
            expect(isCompleteAddress('12345678901')).toBe(true);
        });

        test('returns true for a long address with multiple parts', () => {
            expect(
                isCompleteAddress('1600 Pennsylvania Ave NW, Washington, DC 20500')
            ).toBe(true);
        });
    });

    describe('incomplete addresses (length <= 10)', () => {
        test('returns false for an empty string', () => {
            expect(isCompleteAddress('')).toBe(false);
        });

        test('returns false for a string of exactly 10 characters (boundary)', () => {
            expect(isCompleteAddress('1234567890')).toBe(false);
        });

        test('returns false for a short string', () => {
            expect(isCompleteAddress('123 Main')).toBe(false);
        });

        test('returns false for a single character', () => {
            expect(isCompleteAddress('a')).toBe(false);
        });
    });

    test('always returns a boolean', () => {
        expect(typeof isCompleteAddress('123 Main St, Springfield')).toBe('boolean');
        expect(typeof isCompleteAddress('short')).toBe('boolean');
        expect(typeof isCompleteAddress('')).toBe('boolean');
    });

    test('throws when called without an argument', () => {
        expect(() => isCompleteAddress()).toThrow(TypeError);
    });

    test('throws when called with null', () => {
        expect(() => isCompleteAddress(null)).toThrow(TypeError);
    });
});
