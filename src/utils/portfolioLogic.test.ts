import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMailtoHref,
  computeDatasetSummary,
  computeMagneticOffset,
  computeParallaxOffset,
  computeRepulsionForce,
  filterExperiences,
  filterProjects,
  validateContactForm,
} from './portfolioLogic';
import { DATALENS_DATASETS, EXPERIENCES, PROJECTS } from '../data/portfolioData';

test('filterProjects returns all items for All and narrows by category', () => {
  assert.equal(filterProjects(PROJECTS, 'All').length, PROJECTS.length);
  const dataProjects = filterProjects(PROJECTS, 'Data & AI');
  assert.equal(dataProjects.length, 2);
  assert.deepEqual(
    dataProjects.map((p) => p.id),
    ['datalens', 'agrismart-ai'],
  );
  assert.ok(PROJECTS.every((p) => Boolean(p.caseStudy.challenge && p.caseStudy.approach && p.caseStudy.learning)));
});

test('filterExperiences narrows correctly by category', () => {
  assert.equal(filterExperiences(EXPERIENCES, 'All').length, EXPERIENCES.length);
  const hackathons = filterExperiences(EXPERIENCES, 'Hackathons');
  assert.equal(hackathons.length, 3);
  assert.ok(hackathons.every((item) => item.category === 'Hackathons'));
});

test('computeDatasetSummary computes mean, min, max, and deltaPercent accurately', () => {
  const summary = computeDatasetSummary(DATALENS_DATASETS[0].rows);
  assert.equal(summary.count, 6);
  assert.equal(summary.min, 64);
  assert.equal(summary.max, 88);
  assert.equal(summary.mean, 75.7);
  assert.equal(summary.deltaPercent, 37.5);
});

test('computeDatasetSummary handles empty dataset safely', () => {
  const summary = computeDatasetSummary([]);
  assert.deepEqual(summary, {
    count: 0,
    mean: 0,
    min: 0,
    max: 0,
    deltaPercent: 0,
  });
});

test('validateContactForm rejects invalid inputs and accepts valid submissions', () => {
  const invalid = validateContactForm({
    name: 'A',
    email: 'not-an-email',
    subject: '',
    message: 'Too short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.subject);
  assert.ok(invalid.errors.message);

  const valid = validateContactForm({
    name: 'Alex Morgan',
    email: 'alex@example.com',
    subject: 'Studio Project Enquiry',
    message: 'Interested in collaborating on a community web dashboard.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('buildMailtoHref encodes subject and message safely', () => {
  const href = buildMailtoHref('test@example.com', {
    name: 'Alex',
    email: 'alex@example.com',
    subject: 'Collaboration & AI',
    message: 'Hello Enesa, let us chat about a project.',
  });
  assert.ok(href.startsWith('mailto:test@example.com?subject=Collaboration%20%26%20AI'));
  assert.ok(href.includes('Reply-to%3A%20alex%40example.com'));
});

test('computeMagneticOffset tracks cursor direction and clamps within maxOffset', () => {
  const bounds = { left: 100, top: 200, width: 120, height: 44 };
  assert.deepEqual(computeMagneticOffset(160, 222, bounds), { x: 0, y: 0 });

  const shifted = computeMagneticOffset(180, 232, bounds, 0.35, 10);
  assert.equal(shifted.x, 7);
  assert.equal(shifted.y, 3.5);

  const clamped = computeMagneticOffset(300, 50, bounds, 0.5, 10);
  assert.deepEqual(clamped, { x: 10, y: -10 });

  assert.deepEqual(
    computeMagneticOffset(160, 222, { left: 0, top: 0, width: 0, height: 0 }),
    { x: 0, y: 0 },
  );
});

test('computeParallaxOffset maps cursor coordinates to bounded directional shift', () => {
  const bounds = { left: 0, top: 0, width: 1000, height: 600 };
  assert.deepEqual(computeParallaxOffset(500, 300, bounds, 20, 14), { x: 0, y: 0 });
  assert.deepEqual(computeParallaxOffset(1000, 0, bounds, 20, 14), { x: 20, y: -14 });
  assert.deepEqual(computeParallaxOffset(-200, 900, bounds, 20, 14), { x: -20, y: 14 });
  assert.deepEqual(
    computeParallaxOffset(200, 200, { left: 0, top: 0, width: 0, height: 0 }),
    { x: 0, y: 0 },
  );
});

test('computeRepulsionForce pushes particles inside radius and returns zero outside', () => {
  assert.deepEqual(computeRepulsionForce(300, 300, 100, 100, 140, 0.5), {
    fx: 0,
    fy: 0,
    proximity: 0,
  });

  const pushed = computeRepulsionForce(170, 100, 100, 100, 140, 0.5);
  assert.equal(pushed.proximity, 0.5);
  assert.equal(pushed.fx, 0.25);
  assert.equal(pushed.fy, 0);
});

test('FocusFlow project status reflects completed build', () => {
  const focusFlow = PROJECTS.find((p) => p.id === 'focusflow');
  assert.ok(focusFlow);
  assert.equal(focusFlow.status, 'Completed build');
});

