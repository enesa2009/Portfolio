import type {
  DataLensRow,
  ExperienceCategory,
  ExperienceItem,
  ProjectCategory,
  ProjectItem,
} from '../data/portfolioData';

export interface DatasetSummary {
  count: number;
  mean: number;
  min: number;
  max: number;
  deltaPercent: number;
}

export interface ContactFormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormValues, string>>;
}

export function filterProjects(
  projects: ProjectItem[],
  category: ProjectCategory,
): ProjectItem[] {
  if (category === 'All') {
    return projects;
  }
  return projects.filter((project) => project.category === category);
}

export function filterExperiences(
  experiences: ExperienceItem[],
  category: ExperienceCategory,
): ExperienceItem[] {
  if (category === 'All') {
    return experiences;
  }
  return experiences.filter((item) => item.category === category);
}

export function computeDatasetSummary(rows: DataLensRow[]): DatasetSummary {
  if (rows.length === 0) {
    return { count: 0, mean: 0, min: 0, max: 0, deltaPercent: 0 };
  }

  let sum = 0;
  let min = rows[0].value;
  let max = rows[0].value;

  for (const row of rows) {
    sum += row.value;
    if (row.value < min) min = row.value;
    if (row.value > max) max = row.value;
  }

  const mean = Number((sum / rows.length).toFixed(1));
  const first = rows[0].value;
  const last = rows[rows.length - 1].value;
  const deltaPercent =
    first === 0 ? 0 : Number((((last - first) / first) * 100).toFixed(1));

  return {
    count: rows.length,
    mean,
    min,
    max,
    deltaPercent,
  };
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContactForm(
  values: ContactFormValues,
): ContactValidationResult {
  const errors: Partial<Record<keyof ContactFormValues, string>> = {};

  const trimmedName = values.name.trim();
  const trimmedEmail = values.email.trim();
  const trimmedSubject = values.subject.trim();
  const trimmedMessage = values.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (trimmedSubject.length < 2) {
    errors.subject = 'Please select or enter a subject.';
  }

  if (trimmedMessage.length < 10) {
    errors.message = 'Please share a brief message (at least 10 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildMailtoHref(
  recipientEmail: string,
  values: ContactFormValues,
): string {
  const subject = encodeURIComponent(values.subject.trim() || 'Portfolio Enquiry');
  const body = encodeURIComponent(
    `Hi Enesa,\n\n${values.message.trim()}\n\nBest regards,\n${values.name.trim()}\nReply-to: ${values.email.trim()}`,
  );
  return `mailto:${recipientEmail}?subject=${subject}&body=${body}`;
}

export interface MagneticBounds {
  left: number;
  top: number;
  width: number;
  height: number;
}

export function computeMagneticOffset(
  pointerX: number,
  pointerY: number,
  bounds: MagneticBounds,
  strength = 0.34,
  maxOffset = 10,
): { x: number; y: number } {
  if (bounds.width <= 0 || bounds.height <= 0 || maxOffset <= 0) {
    return { x: 0, y: 0 };
  }

  const centerX = bounds.left + bounds.width / 2;
  const centerY = bounds.top + bounds.height / 2;
  const rawX = (pointerX - centerX) * strength;
  const rawY = (pointerY - centerY) * strength;

  const clamp = (val: number) =>
    Number(Math.max(-maxOffset, Math.min(maxOffset, val)).toFixed(2));

  return {
    x: clamp(rawX),
    y: clamp(rawY),
  };
}

export function computeParallaxOffset(
  pointerX: number,
  pointerY: number,
  bounds: MagneticBounds,
  maxShiftX = 18,
  maxShiftY = 14,
): { x: number; y: number } {
  if (bounds.width <= 0 || bounds.height <= 0) {
    return { x: 0, y: 0 };
  }

  const normX = ((pointerX - bounds.left) / bounds.width - 0.5) * 2;
  const normY = ((pointerY - bounds.top) / bounds.height - 0.5) * 2;

  const clampedX = Math.max(-1, Math.min(1, normX));
  const clampedY = Math.max(-1, Math.min(1, normY));

  return {
    x: Number((clampedX * maxShiftX).toFixed(2)),
    y: Number((clampedY * maxShiftY).toFixed(2)),
  };
}

export function computeRepulsionForce(
  px: number,
  py: number,
  cursorX: number,
  cursorY: number,
  radius = 145,
  strength = 0.45,
): { fx: number; fy: number; proximity: number } {
  if (radius <= 0 || strength <= 0) {
    return { fx: 0, fy: 0, proximity: 0 };
  }

  const dx = px - cursorX;
  const dy = py - cursorY;
  const dist = Math.hypot(dx, dy);

  if (dist >= radius) {
    return { fx: 0, fy: 0, proximity: 0 };
  }

  const proximity = Number((1 - dist / radius).toFixed(4));
  if (dist < 0.001) {
    return { fx: Number(strength.toFixed(4)), fy: 0, proximity: 1 };
  }

  const magnitude = proximity * strength;
  return {
    fx: Number(((dx / dist) * magnitude).toFixed(4)),
    fy: Number(((dy / dist) * magnitude).toFixed(4)),
    proximity,
  };
}

