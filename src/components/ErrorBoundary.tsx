import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Ocorreu um erro inesperado ao carregar a página.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white text-[#1F2937] flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-3xl border border-gray-200 bg-[#F7F8FA] p-8 text-center">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#B91C1C] mb-3">
              D.BLANK IMÓVEIS
            </p>
            <h1 className="text-2xl font-bold mb-3">Algo saiu do esperado</h1>
            <p className="text-sm text-gray-600 mb-6 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 rounded-full bg-[#B91C1C] text-white text-xs font-semibold uppercase tracking-wider hover:opacity-90 transition cursor-pointer"
            >
              Recarregar página
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
