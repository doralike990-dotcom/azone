import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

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
      errorMessage: error.message || 'Terjadi kesalahan sistem.',
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Unhandled application error:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8FC] dark:bg-[#0A0614] flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white dark:bg-[#160B22] border border-[#E5DFEE] dark:border-[#36113C] rounded-2xl p-6 text-center shadow-xl">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#BC2C5D]/15 text-[#BC2C5D] dark:text-[#E96559] flex items-center justify-center mb-3">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-[#0A0614] dark:text-[#F7F4FA]">
              Terjadi Gangguan Koneksi Data
            </h2>
            <p className="mt-2 text-xs text-[#5A5378] dark:text-[#B9B2D1] leading-relaxed">
              Sistem mengalami kendala saat memproses data. Silakan muat ulang halaman untuk melanjutkan.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-5 px-4 py-2 text-xs font-semibold bg-[#36113C] dark:bg-[#E96559] text-white dark:text-[#0A0614] rounded-lg hover:bg-[#BC2C5D] dark:hover:bg-[#f07b70] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Muat Ulang Halaman</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
