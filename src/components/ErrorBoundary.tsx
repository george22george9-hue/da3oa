import { Component, type ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main dir="rtl" style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', padding: '2rem', textAlign: 'center', background: 'var(--ivory)', color: 'var(--brown)' }}>
        <div>
          <h1 className="font-arabic" style={{ fontWeight: 400 }}>حصلت مشكلة بسيطة</h1>
          <p className="font-arabic">حدّث الصفحة وحاول تاني، ولو المشكلة استمرت ابعتلنا على واتساب.</p>
          <button type="button" className="btn-luxury" onClick={() => window.location.reload()}>تحديث الصفحة</button>
        </div>
      </main>
    );
  }
}
