import React from 'react';
import CurrencyConverter from '../components/CurrencyConverter';

export default function Home() {
  return (
    <main className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-10 col-lg-8">
          <CurrencyConverter />
        </div>
      </div>
    </main>
  );
}
