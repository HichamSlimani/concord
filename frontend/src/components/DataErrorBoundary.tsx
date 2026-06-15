'use client';

import { Component, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, ExternalLink } from 'lucide-react';
import { CONTRACT_ADDRESS, EXPLORER } from '@/lib/contract';

interface Props {
  children: ReactNode;
  title?: string;
  onRetry?: () => void;
}

interface State {
  hasError: boolean;
}

// Per-section boundary: a thrown render error in one chain-reading section
// degrades to an error card with retry + explorer link, while the rest of the
// page (and the hero graph) keep working.
export default class DataErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  reset = () => {
    this.setState({ hasError: false });
    this.props.onRetry?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="glass" style={{ padding: 22, textAlign: 'center' }}>
          <AlertTriangle size={22} style={{ color: 'var(--danger)' }} />
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, marginTop: 10 }}>
            {this.props.title ?? 'This panel could not render'}
          </div>
          <div style={{ color: 'var(--muted)', fontSize: 13, marginTop: 6 }}>
            The rest of the war-room is unaffected. Try again, or inspect on the explorer.
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 14 }}>
            <button className="btn btn-ghost" onClick={this.reset}>
              <RefreshCw size={15} /> Retry
            </button>
            <a
              className="btn btn-ghost"
              href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={15} /> Explorer
            </a>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
