import { Component } from 'react';
import Button from './Button.jsx';
import EmptyState from './EmptyState.jsx';

/**
 * Bắt lỗi khi render để không bị trắng cả trang.
 *   <ErrorBoundary><App /></ErrorBoundary>
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Lỗi giao diện:', error, info?.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
        <EmptyState
          title="Có lỗi xảy ra"
          description="Trang gặp sự cố khi hiển thị. Bạn thử tải lại trang nhé."
          className="w-full max-w-md"
          action={<Button onClick={() => window.location.reload()}>Tải lại trang</Button>}
        />
      </div>
    );
  }
}

export default ErrorBoundary;
