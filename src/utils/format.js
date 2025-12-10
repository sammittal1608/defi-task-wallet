/**
 * Formats an Ethereum address to a shortened display format.
 * @param {string} address - The full Ethereum address.
 * @param {number} start - Number of characters to show at the start.
 * @param {number} end - Number of characters to show at the end.
 * @returns {string} - The formatted address (e.g., "0x1234...abcd").
 */
export const formatAddress = (address, start = 6, end = 4) => {
    if (!address) return '';
    return `${address.substring(0, start)}...${address.substring(address.length - end)}`;
};
