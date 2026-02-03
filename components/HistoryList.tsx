import React from 'react';

export interface HistoryItem {
  id: string;
  date: string; // Rate date or Transaction date? "List them with date and time". Usually transaction time.
  rateDate?: string; // If historical
  from: string;
  to: string;
  amount: number;
  result: number;
  rate: number;
  timestamp: string; // ISO string of when calculation happened
}

interface HistoryListProps {
  history: HistoryItem[];
  onClear: () => void;
}

const HistoryList: React.FC<HistoryListProps> = ({ history, onClear }) => {
  if (history.length === 0) {
    return <div className="text-center text-muted mt-4">No conversion history yet.</div>;
  }

  return (
    <div className="mt-5 animate-fade-in">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="mb-0">Conversion History</h4>
        <button className="btn btn-sm btn-outline-danger" onClick={onClear}>
          <i className="bi bi-trash"></i> Clear
        </button>
      </div>
      <div className="history-container" style={{ maxHeight: '300px', overflowY: 'auto' }}>
        {history.map((item) => (
          <div key={item.id} className="history-item d-flex justify-content-between align-items-center">
            <div>
              <div className="fw-bold">
                {item.amount} {item.from} <i className="bi bi-arrow-right-short"></i> {item.result.toFixed(2)} {item.to}
              </div>
              <div className="small text-white-50">
                Rate: 1 {item.from} = {item.rate.toFixed(4)} {item.to}
                {item.rateDate && (
                  <span className="ms-2 badge bg-info text-dark">
                    Historical: {item.rateDate}
                  </span>
                )}
              </div>
            </div>
            <div className="text-end small text-white-50">
              <div>{new Date(item.timestamp).toLocaleDateString()}</div>
              <div>{new Date(item.timestamp).toLocaleTimeString()}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistoryList;
