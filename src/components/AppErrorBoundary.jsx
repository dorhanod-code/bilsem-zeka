import { Component } from 'react';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';
import { reportAppError } from '../services/errorMonitorService';
import { voiceService } from '../services/voiceService';

export class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      prevResetKey: props.resetKey,
    };
  }

  static getDerivedStateFromProps(nextProps, prevState) {
    if (
      nextProps.resetKey !== undefined &&
      nextProps.resetKey !== prevState.prevResetKey
    ) {
      return {
        hasError: false,
        errorMessage: '',
        prevResetKey: nextProps.resetKey,
      };
    }
    return null;
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Beklenmeyen ekran hatası',
    };
  }

  componentDidCatch(error, errorInfo) {
    try {
      voiceService.stop();
    } catch {
      // Ses durdurma hatası kurtarma ekranını engellemez
    }

    reportAppError({
      source: 'AppErrorBoundary',
      message: error?.message || String(error || 'Bilinmeyen bileşen hatası'),
      stack: error?.stack || errorInfo?.componentStack || '',
      context: {
        screen: this.props.sectionName || 'Uygulama',
        category: this.props.category || '',
        componentStack: (errorInfo?.componentStack || '').slice(0, 600),
      },
    });
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: '' });
    if (typeof this.props.onReset === 'function') {
      this.props.onReset();
    }
  };

  handleGoHome = () => {
    this.setState({ hasError: false, errorMessage: '' });
    if (typeof this.props.onGoHome === 'function') {
      this.props.onGoHome();
      return;
    }
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-[100dvh] bg-gradient-to-br from-[#fdfaf4] via-[#f7f9fd] to-[#eef2ff] flex items-center justify-center p-4 sm:p-6">
        <div
          role="alert"
          className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-lg p-6 sm:p-8 text-center space-y-5"
        >
          <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-50 border-2 border-amber-200 text-amber-600 flex items-center justify-center">
            <AlertTriangle size={32} />
          </div>

          <div className="space-y-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              Küçük bir aksaklık oldu!
            </h1>
            <p className="text-sm text-slate-600 font-medium leading-relaxed">
              Hiç merak etme, yıldızların ve ilerlemen güvende. Aşağıdaki düğmelerle hemen devam edebilirsin.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              onClick={this.handleRetry}
              className="flex-1 min-h-[48px] px-4 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
            >
              <RefreshCw size={17} />
              <span>Tekrar Dene</span>
            </button>
            <button
              type="button"
              onClick={this.handleGoHome}
              className="flex-1 min-h-[48px] px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-sm inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Home size={17} />
              <span>Ana Sayfaya Dön</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
