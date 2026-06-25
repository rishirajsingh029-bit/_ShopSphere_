import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[50vh] flex-col items-center justify-center p-8 text-center">
          <h2 className="mb-2 text-2xl font-bold text-red-500">Something went wrong</h2>
          <p className="mb-4 text-gray-600 dark:text-gray-400">Please refresh the page or try again later.</p>
          <button
            onClick={() => window.location.reload()}
            className="rounded-lg bg-primary-600 px-6 py-2 text-white hover:bg-primary-700"
          >
            Refresh Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
