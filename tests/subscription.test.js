import test from 'node:test';
import assert from 'node:assert/strict';
import { hasPremiumAccess } from '../src/lib/subscription.js';

const NOW = Date.parse('2026-12-28T12:00:00.000Z');

test('allows Premium only while the paid period is still valid', () => {
  assert.equal(hasPremiumAccess({
    plan: 'premium',
    subscription_status: 'active',
    subscription_period_end: '2026-12-29T12:00:00.000Z'
  }, NOW), true);
});

test('expires Premium automatically after the paid period ends', () => {
  assert.equal(hasPremiumAccess({
    plan: 'premium',
    subscription_status: 'active',
    subscription_period_end: '2026-12-24T12:00:00.000Z'
  }, NOW), false);
});

test('preserves an explicitly granted Premium override without a payment expiry', () => {
  assert.equal(hasPremiumAccess({ plan: 'premium', subscription_status: 'active', premium_access_override: true }, NOW), true);
});

test('does not grant indefinite Premium when an active record has no expiry', () => {
  assert.equal(hasPremiumAccess({
    plan: 'premium',
    subscription_status: 'active'
  }, NOW), false);
});

test('allows a past-due subscription only during the grace period', () => {
  assert.equal(hasPremiumAccess({
    plan: 'premium',
    subscription_status: 'past_due',
    grace_period_end: '2026-12-30T12:00:00.000Z'
  }, NOW), true);
  assert.equal(hasPremiumAccess({
    plan: 'premium',
    subscription_status: 'past_due',
    grace_period_end: '2026-12-27T12:00:00.000Z'
  }, NOW), false);
});

test('never grants Premium for Free, canceled, or inactive profiles', () => {
  for (const profile of [
    { plan: 'free', subscription_status: 'active', subscription_period_end: '2027-01-01T00:00:00.000Z' },
    { plan: 'premium', subscription_status: 'canceled', subscription_period_end: '2027-01-01T00:00:00.000Z' },
    { plan: 'premium', subscription_status: 'inactive', subscription_period_end: '2027-01-01T00:00:00.000Z' }
  ]) assert.equal(hasPremiumAccess(profile, NOW), false);
});

test('uses a three-day grace period after period end when no explicit grace date exists', () => {
  assert.equal(hasPremiumAccess({
    plan: 'premium',
    subscription_status: 'past_due',
    subscription_period_end: '2026-12-29T12:00:00.000Z'
  }, NOW), true);
  assert.equal(hasPremiumAccess({
    plan: 'premium',
    subscription_status: 'past_due',
    subscription_period_end: '2026-12-20T12:00:00.000Z'
  }, NOW), false);
});

test('rejects malformed expiry timestamps without throwing', () => {
  assert.equal(hasPremiumAccess({
    plan: 'premium',
    subscription_status: 'past_due',
    subscription_period_end: 'not-a-date'
  }, NOW), false);
});

test('keeps access for three days after period end even before provider status sync', () => {
  assert.equal(hasPremiumAccess({
    plan: 'premium',
    subscription_status: 'active',
    subscription_period_end: '2026-12-27T12:00:00.000Z'
  }, NOW), true);
});
