import { Component, ErrorInfo, ReactNode } from 'react';
import { PROFILE_DATA } from '../../data/profile';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Portfolio runtime error:', error, info);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-light-background text-light-on-background p-8 flex items-center justify-center">
          <div className="max-w-lg w-full rounded-lg bg-light-surface border border-light-outline-variant p-8 shadow-md flex flex-col gap-4">
            <span className="font-label text-label-sm text-light-error uppercase">
              3D Scene Recovery
            </span>
            <h1 className="font-display text-headline-lg text-light-on-surface">
              {PROFILE_DATA.name}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Something went wrong while rendering the 3D scene. You can reload the experience or reach out directly.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
              >
                Reload Portfolio
              </button>
              <a
                href={`mailto:${PROFILE_DATA.email}`}
                className="px-4 py-2 rounded bg-light-surface-container text-light-on-surface font-label text-label-lg"
              >
                Contact via Email
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
