import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Terjadi kesalahan pada aplikasi.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF7F2] text-[#23201E] flex items-center justify-center p-6 font-sans">
          <div className="max-w-md w-full bg-white border border-[#E8DFD0] p-8 shadow-sm text-center space-y-4">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#8C7E78] block font-mono">
              L’ÉCRIN EDITIONS
            </span>
            <h2 className="font-serif text-2xl font-light text-[#23201E]">
              Terjadi Gangguan Koneksi Data
            </h2>
            <p className="text-xs text-[#73665F] leading-relaxed">
              Silakan muat ulang halaman untuk menyegarkan sinkronisasi data perpustakaan.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-[#23201E] hover:bg-[#383330] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] font-medium cursor-pointer transition-colors"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
