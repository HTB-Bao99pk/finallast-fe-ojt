const fs = require('fs');
const data = fs.readFileSync('frontend/franchies/src/pages/guest/GuestCheckoutPage.tsx','utf8'); 
console.log(data.split('\n').slice(40,120).join('\n')); 
