import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { SEVERITIES, STATUSES, TIMELINE_TYPES } from '../constants/incident.js';
import { sandboxPlugin } from '../demo/sandboxPlugin.js';

const timelineEntrySchema = new mongoose.Schema({
  type: { type: String, enum: TIMELINE_TYPES, default: 'note' },
  // Longer than a note may be, because resolving copies the root cause in here.
  message: { type: String, required: true, trim: true, maxlength: 2100 },
  author: { type: String, required: true, trim: true, maxlength: 60 },
  createdAt: { type: Date, default: Date.now },
});

const incidentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    service: { type: String, required: true, trim: true, maxlength: 60 },
    severity: { type: String, enum: SEVERITIES, required: true },
    status: { type: String, enum: STATUSES, default: 'open' },
    owner: { type: String, required: true, trim: true, maxlength: 60 },
    startedAt: { type: Date, required: true },
    resolvedAt: { type: Date, default: null },
    rootCause: { type: String, trim: true, maxlength: 2000, default: '' },
    timeline: [timelineEntrySchema],
  },
  { timestamps: true },
);

// The list page always sorts by start time, usually within one status.
incidentSchema.index({ status: 1, startedAt: -1 });
incidentSchema.index({ startedAt: -1 });

if (env.demo) incidentSchema.plugin(sandboxPlugin);

export const Incident = mongoose.model('Incident', incidentSchema);
