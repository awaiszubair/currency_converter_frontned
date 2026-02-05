"use client";

import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import HistoryList, { HistoryItem } from "./HistoryList";

interface CurrencyData {
  symbol: string;
  name: string;
  symbol_native: string;
  decimal_digits: number;
  rounding: number;
  code: string;
  name_plural: string;
}

interface CurrenciesResponse {
  data: Record<string, CurrencyData>;
}

const CurrencyConverter: React.FC = () => {
  const [amount, setAmount] = useState<number>(1);
  const [fromCurrency, setFromCurrency] = useState<string>("USD");
  const [toCurrency, setToCurrency] = useState<string>("EUR");
  const [currencies, setCurrencies] = useState<Record<string, CurrencyData>>(
    {},
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<number | null>(null);
  const [rate, setRate] = useState<number | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const threeDaysAgo = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() - 3);
    return date.toISOString().split("T")[0];
  }, []);

  const [isHistorical, setIsHistorical] = useState<boolean>(false);
  const [historicalDate, setHistoricalDate] = useState<string>(threeDaysAgo);

  useEffect(() => {
    const savedHistory = localStorage.getItem("conversionHistory");
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("conversionHistory", JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    const fetchCurrencies = async () => {
      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_BASE_URL}/currency/list`,
        );
        if (response.data && response.data.data) {
          setCurrencies(response.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch currencies", error);
      }
    };
    fetchCurrencies();
  }, []);

  const handleConvert = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setRate(null);

    try {
      let url = `${process.env.NEXT_PUBLIC_BASE_URL}/currency/convert`;
      let params: any = {
        from: fromCurrency,
        to: toCurrency,
        amount: amount,
      };

      if (isHistorical) {
        url = `${process.env.NEXT_PUBLIC_BASE_URL}/currency/historical`;
        params.date = historicalDate;
      }

      const response = await axios.get(url, { params });

      const data = response.data;
      setResult(data.result);
      setRate(data.rate);

      const newItem: HistoryItem = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        from: fromCurrency,
        to: toCurrency,
        amount: amount,
        result: data.result,
        rate: data.rate,
        rateDate: isHistorical ? historicalDate : undefined,
        date: historicalDate,
      };

      setHistory((prev) => [newItem, ...prev]);
    } catch (error) {
      console.error("Conversion failed", error);
      alert("Selected currency is not available for conversion");
    } finally {
      setLoading(false);
    }
  };

  const handleSwap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("conversionHistory");
  };

  return (
    <div
      className="glass-card p-4 mx-auto"
      style={{ maxWidth: "600px", width: "100%" }}
    >
      <div className="text-center mb-4">
        <h2 className="fw-bold">
          <i className="bi bi-currency-exchange me-2"></i>TA Solutions Converter
        </h2>
        <p className="text-white-50">
          Premium Real-time & Historical Currency Conversion
        </p>
      </div>

      <div className="d-flex justify-content-center mb-4">
        <div className="btn-group" role="group">
          <button
            type="button"
            className={`btn ${!isHistorical ? "btn-primary" : "btn-outline-light"}`}
            onClick={() => setIsHistorical(false)}
          >
            Live Rates
          </button>
          <button
            type="button"
            className={`btn ${isHistorical ? "btn-primary" : "btn-outline-light"}`}
            onClick={() => setIsHistorical(true)}
          >
            Historical Rates
          </button>
        </div>
      </div>

      <form onSubmit={handleConvert} className="position-relative">
        <div className="mb-3">
          <label className="form-label small text-uppercase fw-bold text-white-50">
            Amount
          </label>
          <div className="input-group">
            <span className="input-group-text bg-transparent border-end-0 text-white">
              <i className="bi bi-cash"></i>
            </span>
            <input
              type="number"
              className="form-control border-start-0 ps-0"
              value={amount}
              onChange={(e) => setAmount(parseFloat(e.target.value))}
              min="0.01"
              step="any"
              required
            />
          </div>
        </div>

        {isHistorical && (
          <div className="mb-3 animate-fade-in">
            <label className="form-label small text-uppercase fw-bold text-white-50">
              Date
            </label>
            <input
              type="date"
              className="form-control"
              value={historicalDate}
              max={threeDaysAgo}
              onChange={(e) => setHistoricalDate(e.target.value)}
              required
            />
          </div>
        )}

        <div className="row g-2 align-items-center mb-3">
          <div className="col-5">
            <label className="form-label small text-uppercase fw-bold text-white-50">
              From
            </label>
            <select
              className="form-select"
              value={fromCurrency}
              onChange={(e) => setFromCurrency(e.target.value)}
            >
              {Object.values(currencies).map((curr) => (
                <option key={curr.code} value={curr.code}>
                  {curr.code} - {curr.name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-2 text-center pt-3">
            <button
              type="button"
              className="btn btn-outline-light rounded-circle shadow-sm"
              onClick={handleSwap}
            >
              <i className="bi bi-arrow-left-right"></i>
            </button>
          </div>
          <div className="col-5">
            <label className="form-label small text-uppercase fw-bold text-white-50">
              To
            </label>
            <select
              className="form-select"
              value={toCurrency}
              onChange={(e) => setToCurrency(e.target.value)}
            >
              {Object.values(currencies).map((curr) => (
                <option key={curr.code} value={curr.code}>
                  {curr.code} - {curr.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary w-100 py-2 fs-5 mt-2"
          disabled={loading}
        >
          {loading ? (
            <span>
              <span className="spinner-border spinner-border-sm me-2"></span>
              Converting...
            </span>
          ) : (
            <span>Convert Currency</span>
          )}
        </button>
      </form>

      {result !== null && (
        <div
          className="mt-4 p-3 rounded text-center animate-fade-in"
          style={{
            background: "rgba(0, 210, 255, 0.15)",
            border: "1px solid rgba(0, 210, 255, 0.3)",
          }}
        >
          <div className="small text-white-50 mb-1">
            {amount} {fromCurrency} =
          </div>
          <h1 className="display-4 fw-bold text-white mb-0">
            {result.toFixed(2)} <span className="fs-4">{toCurrency}</span>
          </h1>
          <div className="small text-white-50 mt-2">
            Exchange Rate: 1 {fromCurrency} = {rate?.toFixed(6)} {toCurrency}
            {isHistorical && (
              <div className="badge bg-warning text-dark ms-2">
                Rate on {historicalDate}
              </div>
            )}
          </div>
        </div>
      )}

      <hr className="my-5 border-secondary" />

      <HistoryList history={history} onClear={clearHistory} />
    </div>
  );
};

export default CurrencyConverter;
