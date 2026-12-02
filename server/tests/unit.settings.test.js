import { describe, it, expect } from 'vitest';
import mongoose from 'mongoose';
import { settingsSchema, projectSchema } from '../src/validators/schemas.js';
import { SiteSettings } from '../src/models/SiteSettings.js';

describe('Settings: availability + WhatsApp', () => {
  it('accepts a valid availability block', () => {
    const r = settingsSchema.safeParse({ availability: { status: 'booked', message: 'Fully booked', nextAvailable: 'Feb 2027', workStartHour: 10, workEndHour: 19 } });
    expect(r.success).toBe(true);
  });
  it('rejects an unknown availability status', () => {
    expect(settingsSchema.safeParse({ availability: { status: 'sleeping' } }).success).toBe(false);
  });
  it('rejects out-of-range working hours', () => {
    expect(settingsSchema.safeParse({ availability: { workStartHour: 30 } }).success).toBe(false);
  });
  it('normalises the WhatsApp number to digits only', () => {
    const r = settingsSchema.safeParse({ whatsapp: { enabled: true, number: '+91 98765-43210' } });
    expect(r.success).toBe(true);
    expect(r.data.whatsapp.number).toBe('919876543210');
  });
  it('model provides sensible defaults', () => {
    const doc = new SiteSettings({});
    expect(doc.availability.status).toBe('available');
    expect(doc.availability.message).toBe('Available for select projects');
    expect(doc.whatsapp.enabled).toBe(false);
  });
  it('model rejects an invalid status enum', () => {
    const doc = new SiteSettings({ availability: { status: 'nope' } });
    expect(doc.validateSync()).toBeInstanceOf(mongoose.Error.ValidationError);
  });
});

describe('Project: architectureFlow', () => {
  it('accepts an architecture flow string', () => {
    const r = projectSchema.safeParse({ title: 'ERP', architectureFlow: 'React -> Laravel API -> MySQL + Redis' });
    expect(r.success).toBe(true);
    expect(r.data.architectureFlow).toContain('->');
  });
});

describe('settings.controller.update merges nested objects', () => {
  it('a partial availability update keeps sibling fields', async () => {
    const doc = new SiteSettings({ availability: { status: 'available', message: 'Custom msg', nextAvailable: 'Mar 2027' } });
    doc.save = async () => doc;
    const orig = SiteSettings.getSingleton;
    SiteSettings.getSingleton = async () => doc;
    const { update } = await import('../src/controllers/settings.controller.js');
    const res = { status() { return this; }, json(b) { this.body = b; return this; } };
    await update({ body: { availability: { status: 'booked' }, whatsapp: { enabled: true, number: '919876543210' }, name: 'P M' } }, res, (e) => { throw e; });
    SiteSettings.getSingleton = orig;
    expect(doc.availability.status).toBe('booked');
    expect(doc.availability.message).toBe('Custom msg');
    expect(doc.availability.nextAvailable).toBe('Mar 2027');
    expect(doc.whatsapp.enabled).toBe(true);
    expect(doc.whatsapp.label).toBe('Chat on WhatsApp');
    expect(doc.name).toBe('P M');
  });
});

describe('Settings: Ask AI side tab', () => {
  it('model has sensible defaults', () => {
    const doc = new SiteSettings({});
    expect(doc.askAi.enabled).toBe(true);
    expect(doc.askAi.prompt).toContain('pradoshmukherjee.in');
    expect(doc.askAi.providers.gemini).toBe(true);
  });
  it('rejects a too-short or too-long question', () => {
    expect(settingsSchema.safeParse({ askAi: { prompt: 'hi' } }).success).toBe(false);
    expect(settingsSchema.safeParse({ askAi: { prompt: 'x'.repeat(1300) } }).success).toBe(false);
  });
  it('turning one assistant off keeps the others', async () => {
    const doc = new SiteSettings({});
    doc.save = async () => doc;
    const orig = SiteSettings.getSingleton;
    SiteSettings.getSingleton = async () => doc;
    const { update } = await import('../src/controllers/settings.controller.js');
    const res = { status() { return this; }, json() { return this; } };
    await update({ body: { askAi: { providers: { gemini: false } } } }, res, (e) => { throw e; });
    SiteSettings.getSingleton = orig;
    expect(doc.askAi.providers.gemini).toBe(false);
    expect(doc.askAi.providers.chatgpt).toBe(true);
    expect(doc.askAi.prompt).toContain('pradoshmukherjee.in');
  });
});
