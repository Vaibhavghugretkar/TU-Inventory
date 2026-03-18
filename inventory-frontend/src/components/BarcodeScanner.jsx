import React, { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';

const BarcodeScanner = ({ onScanSuccess, onClose }) => {
  const scannerRef = useRef(null);
  const [manualBarcode, setManualBarcode] = useState('');
  const [scanMode, setScanMode] = useState('camera'); // 'camera' or 'manual'

  useEffect(() => {
    if (scanMode === 'camera') {
      initializeScanner();
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error);
      }
    };
  }, [scanMode]);

  const initializeScanner = () => {
    const scanner = new Html5QrcodeScanner(
      'barcode-scanner',
      {
        fps: 10,
        qrbox: { width: 250, height: 150 },
        aspectRatio: 1.777778,
        formatsToSupport: [
          'CODE_128',
          'CODE_39',
          'EAN_13',
          'EAN_8',
          'UPC_A',
          'UPC_E',
          'ITF',
          'CODE_93'
        ]
      },
      false
    );

    scanner.render(
      (decodedText) => {
        onScanSuccess(decodedText);
        scanner.clear();
      },
      (error) => {
        // Ignore scan errors, they're too frequent
        console.debug('Scanner error:', error);
      }
    );

    scannerRef.current = scanner;
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (manualBarcode.trim()) {
      onScanSuccess(manualBarcode.trim());
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-dark-card rounded-2xl p-6 max-w-lg w-full shadow-2xl border border-gray-100 dark:border-dark-border">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
            Scan Barcode
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-dark-bg rounded-lg transition-colors"
          >
            <svg className="w-6 h-6 text-gray-600 dark:text-dark-text" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Mode Toggle */}
        <div className="flex space-x-2 mb-6">
          <button
            onClick={() => setScanMode('camera')}
            className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all ${
              scanMode === 'camera'
                ? 'bg-primary-500 text-white'
                : 'bg-gray-200 dark:bg-dark-bg text-gray-700 dark:text-dark-text'
            }`}
          >
            📷 Camera Scan
          </button>
          <button
            onClick={() => setScanMode('manual')}
            className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all ${
              scanMode === 'manual'
                ? 'bg-primary-500 text-white'
                : 'bg-gray-200 dark:bg-dark-bg text-gray-700 dark:text-dark-text'
            }`}
          >
            ⌨️ Manual Entry
          </button>
        </div>

        {/* Scanner/Manual Input Area */}
        {scanMode === 'camera' ? (
          <div>
            <div id="barcode-scanner" className="rounded-lg overflow-hidden mb-4"></div>
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <p className="text-sm text-blue-800 dark:text-blue-300">
                💡 <strong>Tip:</strong> Hold the barcode steady in front of the camera. The scanner will automatically detect and read it.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleManualSubmit}>
            <div className="mb-4">
              <label className="block text-gray-700 dark:text-dark-text font-semibold mb-2">
                Enter Barcode
              </label>
              <input
                type="text"
                value={manualBarcode}
                onChange={(e) => setManualBarcode(e.target.value)}
                placeholder="e.g., INV-20250109-AB12C3"
                className="w-full px-4 py-3 border-2 border-gray-300 dark:border-dark-border bg-white dark:bg-dark-bg rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white font-mono text-lg"
                autoFocus
              />
            </div>
            <button
              type="submit"
              disabled={!manualBarcode.trim()}
              className="w-full gradient-primary text-white font-semibold py-3 rounded-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Submit Barcode
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default BarcodeScanner;