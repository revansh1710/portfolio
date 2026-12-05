import React from 'react';
import { PROFILE_DATA } from '../../data/profile';
import { PROJECTS_DATA } from '../../data/projects';

export const WebGLFallback: React.FC = () => {
  return (
    <div className="min-h-screen w-full bg-light-background text-light-on-background p-6 md:p-8 flex flex-col items-center justify-center overflow-y-auto">
      <div className="max-w-2xl w-full rounded-lg bg-light-surface border border-light-outline-variant p-8 shadow-md flex flex-col gap-5">
        <span className="font-label text-label-sm text-light-tertiary uppercase">
          WebGL Unavailable · Classic Portfolio Mode
        </span>
        <h1 className="font-display text-display-lg-mobile text-light-on-surface">
          {PROFILE_DATA.name}
        </h1>
        <p className="font-title text-title-md text-light-primary">{PROFILE_DATA.title}</p>
        <p className="font-body text-body-md text-light-on-surface-variant">{PROFILE_DATA.intro}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {PROJECTS_DATA.map((project) => (
            <div
              key={project.id}
              className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant"
            >
              <h2 className="font-title text-title-md text-light-on-surface">{project.name}</h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                {project.tagline}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-4 pt-2 font-label text-label-sm text-light-primary">
          <a href={`mailto:${PROFILE_DATA.email}`}>{PROFILE_DATA.email}</a>
          <a href={PROFILE_DATA.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn ↗
          </a>
          <a href={PROFILE_DATA.github} target="_blank" rel="noopener noreferrer">
            GitHub ↗
          </a>
        </div>
      </div>
    </div>
  );
};
