import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Yazılım render hatası yakalandı:', error, errorInfo);
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex-1 flex items-center justify-center p-8 bg-[#07090e] text-slate-100 select-none">
          <div className="max-w-md w-full glass-card p-8 rounded-3xl border border-red-500/30 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 mx-auto flex items-center justify-center text-red-400">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-white">Beklenmeyen Bir Hata Oluştu</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Görsel arayüz yüklenirken bir problemle karşılaşıldı. Sayfayı yenileyerek uygulamayı tekrar başlatabilirsiniz.
            </p>
            <button
              onClick={this.handleReload}
              className="px-6 py-2.5 bg-val-red hover:bg-red-600 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 mx-auto"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Yeniden Başlat</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
