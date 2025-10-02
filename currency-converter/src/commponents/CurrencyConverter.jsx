import React, { useState, useEffect, useRef } from "react";
import "./CurrencyConverter.css";

function CurrencyConverter() {
  const currencies = [
    { code: "USD", name: "US Dollar", countryCode: "us" },
    { code: "EUR", name: "Euro", countryCode: "eu" },
    { code: "GBP", name: "British Pound", countryCode: "gb" },
    { code: "JPY", name: "Japanese Yen", countryCode: "jp" },
    { code: "AUD", name: "Australian Dollar", countryCode: "au" },
    { code: "CAD", name: "Canadian Dollar", countryCode: "ca" },
    { code: "CHF", name: "Swiss Franc", countryCode: "ch" },
    { code: "CNY", name: "Chinese Yuan", countryCode: "cn" },
    { code: "INR", name: "Indian Rupee", countryCode: "in" },
    { code: "NZD", name: "New Zealand Dollar", countryCode: "nz" },
    { code: "PKR", name: "Pakistani Rupee", countryCode: "pk" }
  ];

  const [amount, setAmount] = useState(1);
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("EUR");
  const [result, setResult] = useState(null);
  const [rates, setRates] = useState({});
  const [loading, setLoading] = useState(false);

  // Custom dropdown states
  const [fromOpen, setFromOpen] = useState(false);
  const [toOpen, setToOpen] = useState(false);

  const fromRef = useRef();
  const toRef = useRef();

  const fromCurObj = currencies.find(c => c.code === fromCurrency);
  const toCurObj = currencies.find(c => c.code === toCurrency);

  useEffect(() => {
    const fetchRates = async () => {
      setLoading(true);
      try {
        const res = await fetch(`https://open.er-api.com/v6/latest/${fromCurrency}`);
        const data = await res.json();
        if (data.result === "success") setRates(data.rates);
        else setRates({});
      } catch {
        setRates({});
      } finally {
        setLoading(false);
      }
    };
    fetchRates();
  }, [fromCurrency]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (fromRef.current && !fromRef.current.contains(e.target)) setFromOpen(false);
      if (toRef.current && !toRef.current.contains(e.target)) setToOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleConvert = () => {
    if (!amount || isNaN(amount) || Number(amount) <= 0) return alert("Enter a valid number");
    if (!rates[toCurrency]) return alert("Conversion not available");
    setResult(Number(amount) * rates[toCurrency]);
  };

  const handleSwap = () => {
    const temp = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(temp);
    setResult(null);
  };

  const renderDropdown = (open, setOpen, selected, setSelected, ref) => (
    <div className="custom-select" ref={ref}>
      <div className="select-header" onClick={() => setOpen(!open)}>
        <span className={`fi fi-${selected.countryCode}`}></span>
        {selected.code} - {selected.name}
        <span className="arrow">{open ? "▲" : "▼"}</span>
      </div>
      {open && (
        <div className="select-options">
          {currencies.map((cur) => (
            <div
              key={cur.code}
              className="select-option"
              onClick={() => {
                setSelected(cur.code);
                setOpen(false);
              }}
            >
              <span className={`fi fi-${cur.countryCode}`}></span>
              {cur.code} - {cur.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="converter-container">
      <h1>🌍 Currency Converter</h1>
      <div className="converter">
        <div className="input-group">
          <span className={`fi fi-${fromCurObj.countryCode}`}></span>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="amount-input"
          />
        </div>

        <div className="select-group">
          {renderDropdown(fromOpen, setFromOpen, fromCurObj, setFromCurrency, fromRef)}
          <button onClick={handleSwap} className="swap-btn">⇄</button>
          {renderDropdown(toOpen, setToOpen, toCurObj, setToCurrency, toRef)}
        </div>

        <button onClick={handleConvert} className="convert-btn" disabled={loading}>
          {loading ? <div className="loader"></div> : "Convert"}
        </button>

        {result !== null && !isNaN(result) && (
          <div className="result-card">
            <h2>{amount} <span className={`fi fi-${fromCurObj.countryCode}`}></span> =</h2>
            <h2>{result.toFixed(2)} <span className={`fi fi-${toCurObj.countryCode}`}></span></h2>
          </div>
        )}
      </div>
    </div>
  );
}

export default CurrencyConverter;
