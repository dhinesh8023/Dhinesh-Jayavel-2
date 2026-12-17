import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SECTION_ORDER,
  SECTION_CAMERA_POSES,
  interpolateCorridorPose,
  computeCarouselLayout,
  computeProjectPanelTransform,
  getProjectFocusPose,
  getFrontCertificateIndex,
  computeHomeAboutDoorOpen,
  filterSkillsByCategory,
  filterCertificatesByCategory,
  adaptCameraPoseForViewport,
  shouldShowBackgroundPortrait,
} from './cameraPath';

test('interpolateCorridorPose hits exact section poses at normalized milestones', () => {
  const first = interpolateCorridorPose(0);
  assert.deepEqual(first.position, SECTION_CAMERA_POSES.home.position);
  assert.deepEqual(first.fov, SECTION_CAMERA_POSES.home.fov);

  const last = interpolateCorridorPose(1);
  assert.deepEqual(last.position, SECTION_CAMERA_POSES.contact.position);
  assert.deepEqual(last.target, SECTION_CAMERA_POSES.contact.target);
});

test('interpolateCorridorPose pulls camera back/up (zoom-out arc) mid-transition between sections', () => {
  const start = SECTION_CAMERA_POSES.home;
  const next = SECTION_CAMERA_POSES.about;
  const step = 1 / (SECTION_ORDER.length - 1);
  const mid = interpolateCorridorPose(step * 0.5);

  const linearAvgY = (start.position.y + next.position.y) / 2;
  const linearAvgFov = (start.fov + next.fov) / 2;

  assert.ok(mid.position.y > linearAvgY + 1.0, 'mid-transition should elevate camera during zoom-out');
  assert.ok(mid.fov > linearAvgFov + 3.0, 'mid-transition should widen FOV during zoom-out');
});

test('computeCarouselLayout scales radius dynamically for 8, 10, and 20 certificates without overlap', () => {
  const layout8 = computeCarouselLayout(8);
  const layout10 = computeCarouselLayout(10);
  const layout20 = computeCarouselLayout(20);

  assert.ok(layout10.radius >= layout8.radius);
  assert.ok(layout20.radius > layout10.radius);

  const arcLen20 = layout20.radius * layout20.stepAngle;
  assert.ok(arcLen20 > layout20.cardWidth, 'adjacent frames must not intersect even with 20 certificates');
});

test('getFrontCertificateIndex identifies the front-facing certificate for any rotation', () => {
  const count = 8;
  const step = (Math.PI * 2) / count;
  assert.equal(getFrontCertificateIndex(0, count), 0);
  assert.equal(getFrontCertificateIndex(-step * 3, count), 3);
  assert.equal(getFrontCertificateIndex(step * 2, count), 6);
});

test('project showroom layout and focus pose position camera in front of selected panel', () => {
  const total = 7;
  const centerPanel = computeProjectPanelTransform(3, total);
  assert.equal(Math.round(centerPanel.x * 1000), 0);

  const focusCenter = getProjectFocusPose(3, total);
  assert.ok(focusCenter.position.z > centerPanel.z, 'camera focus pose sits in front of the selected project panel');
  assert.equal(focusCenter.fov, 38);

  const leftPanel = computeProjectPanelTransform(0, total);
  const focusLeft = getProjectFocusPose(0, total);
  assert.ok(focusLeft.position.x > leftPanel.x, 'left outer panel faces inward (+X) so focus camera sits to its +X normal side');

  const rightPanel = computeProjectPanelTransform(6, total);
  const focusRight = getProjectFocusPose(6, total);
  assert.ok(focusRight.position.x < rightPanel.x, 'right outer panel faces inward (-X) so focus camera sits to its -X normal side');
});

test('computeHomeAboutDoorOpen closes at Home, opens toward About, and re-closes when returning to Home', () => {
  const step = 1 / (SECTION_ORDER.length - 1);
  const atHome = computeHomeAboutDoorOpen(0);
  assert.equal(atHome.doorState, 'closed');
  assert.equal(atHome.openAmount, 0);

  const midDoor = computeHomeAboutDoorOpen(step * 0.32);
  assert.equal(midDoor.doorState, 'opening');
  assert.ok(midDoor.openAmount > 0.1 && midDoor.openAmount < 0.9);

  const atAbout = computeHomeAboutDoorOpen(step);
  assert.equal(atAbout.doorState, 'open');
  assert.equal(atAbout.openAmount, 1);

  // Coming back to Home re-closes cleanly
  const backAtHome = computeHomeAboutDoorOpen(0);
  assert.equal(backAtHome.doorState, 'closed');
  assert.equal(backAtHome.openAmount, 0);
});

test('filterSkillsByCategory returns only matching category skills', () => {
  const sample = [
    { id: 'html', category: 'Frontend' },
    { id: 'css', category: 'Frontend' },
    { id: 'node', category: 'Backend & Data' },
    { id: 'py', category: 'Languages' },
    { id: 'ml', category: 'Tools & AI' },
  ];
  assert.equal(filterSkillsByCategory(sample, 'All').length, 5);
  assert.deepEqual(
    filterSkillsByCategory(sample, 'Frontend').map((s) => s.id),
    ['html', 'css'],
  );
  assert.deepEqual(
    filterSkillsByCategory(sample, 'Backend & Data').map((s) => s.id),
    ['node'],
  );
  assert.deepEqual(
    filterSkillsByCategory(sample, 'Languages').map((s) => s.id),
    ['py'],
  );
  assert.deepEqual(
    filterSkillsByCategory(sample, 'Tools & AI').map((s) => s.id),
    ['ml'],
  );
});

test('adaptCameraPoseForViewport keeps desktop unchanged and widens FOV / centers subject on portrait mobile', () => {
  const desktopPose = adaptCameraPoseForViewport(SECTION_CAMERA_POSES.contact, 1.6);
  assert.deepEqual(desktopPose, SECTION_CAMERA_POSES.contact);

  const mobilePose = adaptCameraPoseForViewport(SECTION_CAMERA_POSES.contact, 390 / 844);
  assert.ok(mobilePose.fov > SECTION_CAMERA_POSES.contact.fov + 8);
  assert.ok(mobilePose.position.z > SECTION_CAMERA_POSES.contact.position.z);
  assert.ok(Math.abs(mobilePose.target.x) < Math.abs(SECTION_CAMERA_POSES.contact.target.x));
});

test('shouldShowBackgroundPortrait hides 3D background portrait on mobile (< 1024px) and keeps it on desktop', () => {
  assert.equal(shouldShowBackgroundPortrait(390), false);
  assert.equal(shouldShowBackgroundPortrait(768), false);
  assert.equal(shouldShowBackgroundPortrait(1023), false);
  assert.equal(shouldShowBackgroundPortrait(1024), true);
  assert.equal(shouldShowBackgroundPortrait(1440), true);
});

test('filterCertificatesByCategory returns all or only matching category certificates', () => {
  const sample = [
    { id: 'c1', category: 'Internship' },
    { id: 'c2', category: 'Internship' },
    { id: 'c3', category: 'Course' },
    { id: 'c4', category: 'Hackathon' },
    { id: 'c5', category: 'Workshop' },
  ];
  assert.equal(filterCertificatesByCategory(sample, 'All').length, 5);
  assert.deepEqual(
    filterCertificatesByCategory(sample, 'Internship').map((c) => c.id),
    ['c1', 'c2'],
  );
  assert.deepEqual(
    filterCertificatesByCategory(sample, 'Course').map((c) => c.id),
    ['c3'],
  );
  assert.deepEqual(
    filterCertificatesByCategory(sample, 'Hackathon').map((c) => c.id),
    ['c4'],
  );
  assert.deepEqual(
    filterCertificatesByCategory(sample, 'Workshop').map((c) => c.id),
    ['c5'],
  );
});


