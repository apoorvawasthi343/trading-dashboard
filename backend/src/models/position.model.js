// models/ — data shapes and persistence.
// Define the structures the app stores/returns (positions, orders, watchlists).
// If a database/ORM is added later, schema definitions live here.
//
// Example plain-object factory (replace with an ORM/schema when a DB is chosen):
//
// // A single open position in the portfolio.
// function createPosition({ symbol, quantity, avgPrice }) {
//   return {
//     symbol,            // e.g. 'AAPL'
//     quantity,          // number of shares/units held
//     avgPrice,          // average entry price
//     openedAt: null,    // timestamp set when the position is opened
//   };
// }
//
// module.exports = { createPosition };
