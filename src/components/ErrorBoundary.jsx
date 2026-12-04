import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

/**
 * Catches unexpected runtime rendering errors in child sections so the page
 * fails gracefully without crashing sibling views.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
    this.handleRetry = this.handleRetry.bind(this);
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || "An unexpected rendering error occurred.",
    };
  }

  componentDidCatch(error, info) {
    console.error(
      `ErrorBoundary caught an error in ${this.props.sectionName || "view"}:`,
      error,
      info
    );
  }

  handleRetry() {
    this.setState({ hasError: false, errorMessage: "" });
  }

  render() {
    if (this.state.hasError) {
      const sectionName = this.props.sectionName || "This section";
      return (
        <section
          role="alert"
          className="rounded-2xl bg-white border border-red-200 p-5 shadow-xs text-slate-900"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-semibold text-slate-900">
                {sectionName} could not be displayed
              </h2>
              <p className="mt-1 text-sm text-slate-600 break-words">
                {this.state.errorMessage}
              </p>
              <button
                type="button"
                onClick={this.handleRetry}
                className="mt-4 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Try again</span>
              </button>
            </div>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}
