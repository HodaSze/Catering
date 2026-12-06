import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readableMessage =
      'Terjadi kendala saat memuat data menu. Silakan muat ulang halaman.';

    try {
      const parsed = JSON.parse(error.message) as {
        error?: string;
        operationType?: string;
      };
      if (parsed?.error?.toLowerCase().includes('permission')) {
        readableMessage =
          'Akses data tidak diizinkan atau sesi admin telah berakhir. Silakan muat ulang atau masuk kembali.';
      }
    } catch {
      if (error.message) {
        readableMessage = error.message;
      }
    }

    return {
      hasError: true,
      message: readableMessage,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught application error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white text-[#0D1917] flex items-center justify-center px-5">
          <div className="max-w-md w-full rounded-2xl border border-neutral-200 bg-[#F7F9F8] p-6 sm:p-8 text-center">
            <h1 className="text-lg font-semibold text-[#0D1917]">
              Terjadi Gangguan Sistem
            </h1>
            <p className="text-sm text-neutral-600 mt-2 leading-relaxed">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 px-5 py-2.5 rounded-xl bg-[#0D1917] text-[#9EFF4D] text-xs font-semibold hover:bg-[#192C28] transition-colors cursor-pointer"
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
