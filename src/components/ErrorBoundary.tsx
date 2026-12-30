import { Component, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  handleReset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] bg-[var(--bg-page)] text-[var(--text)] flex items-center justify-center p-6">
          <div
            role="alert"
            className="w-full max-w-md surface-card p-6 sm:p-8 text-center space-y-4"
          >
            <h1 className="font-display text-[22px] font-extrabold text-[var(--text)]">
              Something went wrong
            </h1>
            <p className="text-[14px] text-[var(--text-muted)] leading-relaxed">
              SmartMove hit an unexpected display error. Your inputs stay local in this
              browser. Reload the calculator to continue safely.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-1">
              <button
                type="button"
                onClick={this.handleReset}
                className="min-h-[44px] rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--text-on-primary)] font-semibold text-[14px] px-6 py-2.5 transition-colors duration-150 cursor-pointer"
              >
                Reload Calculator
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
