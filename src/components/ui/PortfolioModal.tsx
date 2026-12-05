import React, { FormEvent, useState } from 'react';
import { motion } from 'framer-motion';
import { EXPERIENCE_DATA } from '../../data/experience';
import { PortfolioTab } from '../../data/journey';
import {
  ARTICLES_DATA,
  CERTIFICATIONS_DATA,
  EDUCATION_DATA,
  INTERESTS_DATA,
  PROFILE_DATA,
} from '../../data/profile';
import { ProjectItem, PROJECTS_DATA } from '../../data/projects';
import { SKILLS_DATA } from '../../data/skills';
import { audioManager } from '../../systems/audioManager';
import { useGameStore } from '../../systems/gameState';

const TABS: { id: PortfolioTab; label: string; icon: string }[] = [
  { id: 'profile', label: 'Profile', icon: 'person' },
  { id: 'projects', label: 'Projects', icon: 'deployed_code' },
  { id: 'skills', label: 'Skills', icon: 'terminal' },
  { id: 'experience', label: 'Experience', icon: 'work_history' },
  { id: 'education', label: 'Education', icon: 'school' },
  { id: 'writing', label: 'Articles', icon: 'article' },
  { id: 'interests', label: 'Interests', icon: 'interests' },
  { id: 'contact', label: 'Contact', icon: 'mail' },
];

export const PortfolioModal: React.FC = () => {
  const stage = useGameStore((s) => s.stage);
  const workMode = useGameStore((s) => s.workMode);
  const portfolioOpen = useGameStore((s) => s.portfolioOpen);
  const setPortfolioOpen = useGameStore((s) => s.setPortfolioOpen);
  const activePortfolioTab = useGameStore((s) => s.activePortfolioTab);
  const openPortfolioTab = useGameStore((s) => s.openPortfolioTab);
  const replayOtherRoute = useGameStore((s) => s.replayOtherRoute);
  const resetToApartment = useGameStore((s) => s.resetToApartment);
  const showToast = useGameStore((s) => s.showToast);

  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [schoolView, setSchoolView] = useState<'admissions' | 'parent' | 'schema'>('admissions');
  const [formState, setFormState] = useState({ name: '', email: '', message: '' });
  const [messageReady, setMessageReady] = useState(false);

  if (stage !== 'PORTFOLIO' || !portfolioOpen) return null;

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!formState.name || !formState.email || !formState.message) return;
    audioManager.playBeep(true);
    setMessageReady(true);
    showToast(`Message prepared for ${PROFILE_DATA.email}`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Kaushik Biradar Patil Portfolio"
      className="fixed inset-0 z-30 flex items-center justify-center bg-charcoal/45 backdrop-blur-sm p-3 md:p-6"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.24 }}
        className="w-full max-w-[1140px] max-h-[92vh] rounded-xl bg-light-surface border-4 border-charcoal shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Terminal Header */}
        <header className="px-5 py-3.5 bg-charcoal text-cream-white flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="w-3 h-3 rounded-full bg-subtle-orange" />
              <span className="w-3 h-3 rounded-full bg-warm-beige" />
              <span className="w-3 h-3 rounded-full bg-soft-green" />
            </div>
            <span className="font-mono text-label-sm text-warm-beige">
              kaushik-workstation ~/{workMode.toLowerCase()}/portfolio
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPortfolioOpen(false)}
              className="px-3 py-1.5 rounded bg-charcoal border border-warm-beige/35 text-cream-white font-label text-label-sm hover:bg-warm-beige/10"
            >
              Explore 3D Desk
            </button>
            <button
              type="button"
              onClick={replayOtherRoute}
              className="px-3 py-1.5 rounded bg-muted-blue text-cream-white font-label text-label-sm hover:opacity-90"
            >
              Replay {workMode === 'WFH' ? 'WFO Commute' : 'WFH Route'}
            </button>
            <button
              type="button"
              onClick={resetToApartment}
              className="px-3 py-1.5 rounded bg-subtle-orange text-cream-white font-label text-label-sm hover:opacity-90"
            >
              Back to Bedroom
            </button>
          </div>
        </header>

        {/* Navigation Tabs */}
        <nav
          aria-label="Portfolio sections"
          className="px-5 py-2.5 bg-light-surface-container-low border-b border-light-outline-variant flex items-center gap-1.5 overflow-x-auto shrink-0"
        >
          {TABS.map((tab) => {
            const active = activePortfolioTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  audioManager.playTone(480, 0.04, 'sine', 0.03);
                  openPortfolioTab(tab.id);
                }}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded font-label text-label-lg whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          {activePortfolioTab === 'profile' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
              <div className="md:col-span-2 flex flex-col gap-5">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-light-primary text-light-on-primary flex items-center justify-center font-display text-headline-md shrink-0">
                    {PROFILE_DATA.initials}
                  </div>
                  <div>
                    <h1 className="font-display text-headline-lg text-light-on-surface">
                      {PROFILE_DATA.name}
                    </h1>
                    <p className="font-title text-title-md text-light-primary">
                      {PROFILE_DATA.title}
                    </p>
                  </div>
                </div>

                <p className="font-body text-body-md text-light-on-surface leading-relaxed max-w-prose">
                  {PROFILE_DATA.intro}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => openPortfolioTab('projects')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90"
                  >
                    <span className="material-symbols-outlined text-[18px]">deployed_code</span>
                    View Featured Projects
                  </button>
                  <button
                    type="button"
                    onClick={() => openPortfolioTab('experience')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-surface-container text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-high"
                  >
                    Career Timeline
                  </button>
                  <button
                    type="button"
                    onClick={() => openPortfolioTab('contact')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-tertiary text-light-on-tertiary font-label text-label-lg hover:opacity-90"
                  >
                    Get in Touch
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <div className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1.5">
                  <span className="font-label text-label-sm text-light-tertiary uppercase">
                    Current Role
                  </span>
                  <span className="font-title text-title-md text-light-on-surface">
                    Software Engineer
                  </span>
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    Gigasolv Consulting · Remote
                  </span>
                </div>

                <a
                  href={`mailto:${PROFILE_DATA.email}`}
                  className="p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between hover:border-light-primary"
                >
                  <span className="font-body text-body-md text-light-on-surface truncate">
                    {PROFILE_DATA.email}
                  </span>
                  <span className="font-label text-label-sm text-light-primary shrink-0 ml-2">
                    Email
                  </span>
                </a>

                <a
                  href={PROFILE_DATA.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between hover:border-light-primary"
                >
                  <span className="font-body text-body-md text-light-on-surface">
                    LinkedIn Profile
                  </span>
                  <span className="font-label text-label-sm text-light-primary">Open ↗</span>
                </a>

                <a
                  href={PROFILE_DATA.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between hover:border-light-primary"
                >
                  <span className="font-body text-body-md text-light-on-surface">
                    GitHub (@kaushikpatil1710)
                  </span>
                  <span className="font-label text-label-sm text-light-primary">Open ↗</span>
                </a>
              </div>
            </div>
          )}

          {activePortfolioTab === 'projects' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {PROJECTS_DATA.map((project) => (
                <article
                  key={project.id}
                  className="p-6 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col justify-between gap-4"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-label text-label-sm text-light-tertiary uppercase">
                          {project.role} · {project.year}
                        </span>
                        <h2 className="font-headline text-headline-md text-light-on-surface mt-0.5">
                          {project.name}
                        </h2>
                        <p className="font-label text-label-sm text-light-primary">
                          {project.tagline}
                        </p>
                      </div>
                      {project.version && (
                        <span className="px-2.5 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm whitespace-nowrap">
                          {project.version}
                        </span>
                      )}
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {project.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="px-2.5 py-0.5 rounded bg-light-surface-container text-light-on-surface font-label text-label-sm"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-light-outline-variant">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90"
                    >
                      Interactive Showcase
                    </button>
                    {project.npmUrl && (
                      <a
                        href={project.npmUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 rounded bg-light-tertiary text-light-on-tertiary font-label text-label-lg hover:opacity-90"
                      >
                        View on npm ↗
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}

          {activePortfolioTab === 'skills' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {SKILLS_DATA.map((group) => (
                <div
                  key={group.category}
                  className="p-5 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-3"
                >
                  <h2 className="font-headline text-title-md text-light-on-surface">
                    {group.category}
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="px-3 py-1.5 rounded bg-light-surface border border-light-outline-variant font-label text-label-sm text-light-on-surface"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activePortfolioTab === 'experience' && (
            <div className="flex flex-col gap-5">
              {EXPERIENCE_DATA.map((exp) => (
                <div
                  key={exp.id}
                  className="p-5 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="font-headline text-headline-md text-light-on-surface">
                        {exp.role}
                      </h2>
                      <p className="font-title text-title-md text-light-primary">
                        {exp.company} · {exp.locationOrMode}
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm tabular-nums">
                      {exp.period}
                    </span>
                  </div>

                  <div className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-light-tertiary font-semibold">
                      {exp.environmentTitle}
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {exp.environmentSubtitle}
                    </span>
                  </div>

                  <ul className="list-disc list-inside flex flex-col gap-1.5 text-body-md text-light-on-surface">
                    {exp.highlights.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {exp.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 rounded bg-light-surface-container text-light-on-surface font-label text-label-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activePortfolioTab === 'education' && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-3">
                <h2 className="font-headline text-headline-md text-light-on-surface">Education</h2>
                {EDUCATION_DATA.map((edu) => (
                  <div
                    key={edu.id}
                    className="p-5 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-tertiary tabular-nums">
                        {edu.period}
                      </span>
                      <h3 className="font-headline text-title-md text-light-on-surface">
                        {edu.degree}
                      </h3>
                      <p className="font-body text-body-md text-light-primary">{edu.institution}</p>
                    </div>
                    <div className="px-4 py-2 rounded-md bg-light-surface border border-light-outline-variant text-center">
                      <span className="font-label text-label-sm text-light-on-surface-variant block">
                        CGPA
                      </span>
                      <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                        {edu.cgpa}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-3">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Certifications
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {CERTIFICATIONS_DATA.map((cert) => (
                    <div
                      key={cert.id}
                      className="p-5 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1.5"
                    >
                      <span className="font-label text-label-sm text-light-secondary tabular-nums">
                        Issued {cert.issued}
                      </span>
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {cert.title}
                      </h3>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {cert.issuer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activePortfolioTab === 'writing' && (
            <div className="flex flex-col gap-4">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Articles & Writing
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                  Essays on technology, software engineering, and calm productivity.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ARTICLES_DATA.map((art) => (
                  <article
                    key={art.id}
                    className="p-5 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col justify-between gap-3"
                  >
                    <div className="flex flex-col gap-1.5">
                      <span className="font-label text-label-sm text-light-tertiary uppercase">
                        {art.topic}
                      </span>
                      <h3 className="font-headline text-title-md text-light-on-surface leading-snug">
                        {art.title}
                      </h3>
                    </div>
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Article link placeholder · Coming soon
                    </span>
                  </article>
                ))}
              </div>
            </div>
          )}

          {activePortfolioTab === 'interests' && (
            <div className="flex flex-col gap-5">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Beyond the Keyboard
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                  The everyday interests and curiosities scattered around my desk.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {INTERESTS_DATA.map((interest) => (
                  <div
                    key={interest.id}
                    className="p-5 rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-start gap-3"
                  >
                    <span className="material-symbols-outlined text-[24px] text-light-primary shrink-0">
                      {interest.icon}
                    </span>
                    <div>
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {interest.label}
                      </h3>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {interest.note}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activePortfolioTab === 'contact' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-4">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Contact Kaushik
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Open to connecting on full-stack engineering, frontend performance, headless CMS architecture, and developer tooling.
                </p>
                <div className="flex flex-col gap-2.5">
                  <a
                    href={`mailto:${PROFILE_DATA.email}`}
                    className="p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between hover:border-light-primary"
                  >
                    <span className="font-body text-body-md text-light-on-surface">
                      {PROFILE_DATA.email}
                    </span>
                    <span className="font-label text-label-sm text-light-primary">Email</span>
                  </a>
                  <a
                    href={PROFILE_DATA.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between hover:border-light-primary"
                  >
                    <span className="font-body text-body-md text-light-on-surface">
                      linkedin.com/in/kaushik-patil-03903a243
                    </span>
                    <span className="font-label text-label-sm text-light-primary">LinkedIn ↗</span>
                  </a>
                  <a
                    href={PROFILE_DATA.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between hover:border-light-primary"
                  >
                    <span className="font-body text-body-md text-light-on-surface">
                      github.com/kaushikpatil1710
                    </span>
                    <span className="font-label text-label-sm text-light-primary">GitHub ↗</span>
                  </a>
                </div>
              </div>

              <form
                onSubmit={handleContactSubmit}
                className="p-5 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-3.5"
              >
                <h3 className="font-title text-title-md text-light-on-surface">Send a Message</h3>
                <input
                  type="text"
                  required
                  aria-label="Your Name"
                  placeholder="Your Name"
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-md text-light-on-surface"
                />
                <input
                  type="email"
                  required
                  aria-label="Your Email"
                  placeholder="you@company.com"
                  value={formState.email}
                  onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                  className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-md text-light-on-surface"
                />
                <textarea
                  rows={3}
                  required
                  aria-label="Your Message"
                  placeholder="Write your message..."
                  value={formState.message}
                  onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                  className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-md text-light-on-surface"
                />
                <button
                  type="submit"
                  className="py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90"
                >
                  {messageReady ? 'Message Ready ✓' : 'Send Message'}
                </button>
              </form>
            </div>
          )}
        </main>
      </motion.div>

      {/* Project Interactive Showcase Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedProject.name} Showcase`}
          className="fixed inset-0 z-40 flex items-center justify-center bg-charcoal/55 p-4"
        >
          <div className="max-w-2xl w-full rounded-lg bg-light-surface border border-light-outline-variant p-6 shadow-2xl flex flex-col gap-4 max-h-[88vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-label text-label-sm text-light-tertiary uppercase">
                  {selectedProject.role} · {selectedProject.year}
                  {selectedProject.packageName
                    ? ` · ${selectedProject.packageName} (${selectedProject.version})`
                    : ''}
                </span>
                <h3 className="font-headline text-headline-md text-light-on-surface mt-0.5">
                  {selectedProject.name}
                </h3>
                <p className="font-label text-label-sm text-light-primary">
                  {selectedProject.tagline}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project showcase"
                className="text-light-on-surface-variant hover:text-light-on-surface rounded p-1"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <p className="font-body text-body-md text-light-on-surface-variant">
              {selectedProject.description}
            </p>

            {selectedProject.id === 'strapi-plugin-recycle-bin' && (
              <div className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-3">
                <span className="font-label text-label-sm text-light-primary uppercase">
                  Strapi 5 Soft-Delete Interception Flow
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-center">
                  <div className="p-3 rounded bg-light-surface border border-light-outline-variant">
                    <div className="font-label text-label-sm text-light-tertiary">1. Intercept</div>
                    <div className="font-body text-body-md text-light-on-surface mt-1">
                      Content Delete Request
                    </div>
                  </div>
                  <div className="p-3 rounded bg-light-surface border border-light-outline-variant">
                    <div className="font-label text-label-sm text-light-primary">
                      2. Soft-Delete
                    </div>
                    <div className="font-body text-body-md text-light-on-surface mt-1">
                      Moved to Recycle Bin
                    </div>
                  </div>
                  <div className="p-3 rounded bg-light-surface border border-light-outline-variant">
                    <div className="font-label text-label-sm text-light-secondary">
                      3. Restore / Purge
                    </div>
                    <div className="font-body text-body-md text-light-on-surface mt-1">
                      Safe Editorial Recovery
                    </div>
                  </div>
                </div>
              </div>
            )}

            {selectedProject.id === 'sanity-school-app' && (
              <div className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSchoolView('admissions')}
                    className={`px-3 py-1 rounded font-label text-label-sm ${
                      schoolView === 'admissions'
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface text-light-on-surface'
                    }`}
                  >
                    Admissions Workflow
                  </button>
                  <button
                    type="button"
                    onClick={() => setSchoolView('parent')}
                    className={`px-3 py-1 rounded font-label text-label-sm ${
                      schoolView === 'parent'
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface text-light-on-surface'
                    }`}
                  >
                    Parent Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={() => setSchoolView('schema')}
                    className={`px-3 py-1 rounded font-label text-label-sm ${
                      schoolView === 'schema'
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface text-light-on-surface'
                    }`}
                  >
                    Sanity + PostgreSQL
                  </button>
                </div>
                <div className="p-3 rounded bg-light-surface border border-light-outline-variant font-body text-body-md text-light-on-surface">
                  {schoolView === 'admissions' &&
                    'Enquiry submission → Document upload → Real-time admission status tracking.'}
                  {schoolView === 'parent' &&
                    'Authenticated parent portal with role-based access to student records and admission updates.'}
                  {schoolView === 'schema' &&
                    'Structured Sanity CMS content models paired with PostgreSQL relational workflows in Next.js.'}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface uppercase">
                Key Features
              </span>
              <ul className="list-disc list-inside text-body-md text-light-on-surface grid grid-cols-1 sm:grid-cols-2 gap-1">
                {selectedProject.features.map((feat, idx) => (
                  <li key={idx}>{feat}</li>
                ))}
              </ul>
            </div>

            {selectedProject.npmUrl && (
              <div className="pt-2">
                <a
                  href={selectedProject.npmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-tertiary text-light-on-tertiary font-label text-label-lg"
                >
                  Open npm Package ↗
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
