const dropDowns = document.querySelectorAll(".select-container select");
const fromCurrency = document.querySelector(".from select");
const toCurrency = document.querySelector(".to select");
const amountInput = document.querySelector(".amount input");
const getRateBtn = document.querySelector("form button");
const msg = document.querySelector(".msg");

// The complete list of ISO 4217 currency codes
const currencyList = [
  "AED", "AFN", "ALL", "AMD", "ANG", "AOA", "ARS", "AUD", "AWG", "AZN",
  "BAM", "BBD", "BDT", "BGN", "BHD", "BIF", "BMD", "BND", "BOB", "BRL",
  "BSD", "BTN", "BWP", "BYN", "BZD", "CAD", "CDF", "CHF", "CLP", "CNY",
  "COP", "CRC", "CUP", "CVE", "CZK", "DJF", "DKK", "DOP", "DZD", "EGP",
  "ERN", "ETB", "EUR", "FJD", "FKP", "FOK", "GBP", "GEL", "GGP", "GHS",
  "GIP", "GMD", "GNF", "GTQ", "GYD", "HKD", "HNL", "HRK", "HTG", "HUF",
  "IDR", "ILS", "IMP", "INR", "IQD", "IRR", "ISK", "JEP", "JMD", "JOD",
  "JPY", "KES", "KGS", "KHR", "KMF", "KPW", "KRW", "KWD", "KYD", "KZT",
  "LAK", "LBP", "LKR", "LRD", "LSL", "LYD", "MAD", "MDL", "MGA", "MKD",
  "MMK", "MNT", "MOP", "MRU", "MUR", "MVR", "MWK", "MXN", "MYR", "MZN",
  "NAD", "NGN", "NIO", "NOK", "NPR", "NZD", "OMR", "PAB", "PEN", "PGK",
  "PHP", "PKR", "PLN", "PYG", "QAR", "RON", "RSD", "RUB", "RWF", "SAR",
  "SBD", "SCR", "SDG", "SEK", "SGD", "SHP", "SLL", "SOS", "SRD", "SSP",
  "STN", "SYP", "SZL", "THB", "TJS", "TMT", "TND", "TOP", "TRY", "TTD",
  "TWD", "TZS", "UAH", "UGX", "USD", "UYU", "UZS", "VES", "VND", "VUV",
  "WST", "XAF", "XCD", "XOF", "XPF", "YER", "ZAR", "ZMW", "ZWL"
];

// Populate dropdowns with currency codes
const populateDropdowns = async () => {
    for (let select of dropDowns) {
        for (let currencyCode of currencyList) {
            let newOption = document.createElement("option");
            newOption.value = currencyCode;
            newOption.text = currencyCode;
            select.appendChild(newOption);
        }
    }
};

// Set default selected options and update flags on page load
window.addEventListener("load", () => {
    populateDropdowns();
    fromCurrency.value = "USD";
    toCurrency.value = "PKR";
    updateFlag(fromCurrency);
    updateFlag(toCurrency);
});

// Update the flag image based on the selected currency
const updateFlag = (element) => {
    let currencyCode = element.value;
    let countryCode = currencyCode.slice(0, 2); // crude mapping
    let imgTag = element.parentElement.querySelector("img");
    imgTag.src = `https://flagsapi.com/${countryCode}/shiny/64.png`;
};

// Handle currency selection changes
dropDowns.forEach(select => {
    select.addEventListener("change", (evt) => {
        updateFlag(evt.target);
        getExchangeRate(); // Trigger conversion on currency change
    });
});

// Main function to fetch exchange rate and update UI
const getExchangeRate = async () => {
    let amount = amountInput.value;
    if (amount === "" || amount <= 0) {
        amountInput.value = "1";
        amount = 1;
    }

    const from = fromCurrency.value;
    const to = toCurrency.value;

    const API_KEY = "8d04189d951a17b2328d94e821042103"; // replace with your real key
    const URL = `https://api.exchangeratesapi.io/v1/latest?access_key=${API_KEY}&symbols=${from},${to}`;

    msg.innerText = "Getting exchange rate...";

    try {
        let response = await fetch(URL);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        let data = await response.json();

        if (!data.success) {
            msg.innerText = "API Error: " + (data.error?.type || "Unknown error");
            return;
        }

        // rates are always relative to EUR in free plan
        let eurToFrom = data.rates[from];
        let eurToTo = data.rates[to];

        if (eurToFrom && eurToTo) {
            let rate = eurToTo / eurToFrom;
            let finalAmount = (amount * rate).toFixed(2);
            msg.innerText = `${amount} ${from} = ${finalAmount} ${to}`;
        } else {
            msg.innerText = "Exchange rate not available for this pair.";
        }
    } catch (error) {
        console.error("Failed to fetch exchange rate:", error);
        msg.innerText = "Error fetching exchange rate. Please try again later.";
    }
};

// Event listener for the "Get Exchange Rate" button
getRateBtn.addEventListener("click", (evt) => {
    evt.preventDefault();
    getExchangeRate();
});

// Optional: Get exchange rate when the amount changes
amountInput.addEventListener("input", getExchangeRate);
