/**
 * Legacy localStorage store — retired in favour of the Express API (`./api.js`).
 * Kept as a thin re-export of display helpers so any stray imports still resolve.
 */
export { admittedCount, fmtKsh } from './api.js'
