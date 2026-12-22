import * as incidentService from '../services/incidentService.js';

// Express 5 forwards a rejected promise to the error handler, so these
// functions do not need their own try/catch.

export async function list(req, res) {
  res.json(await incidentService.listIncidents(req.validated.query));
}

export async function get(req, res) {
  res.json(await incidentService.getIncident(req.validated.params.id));
}

export async function create(req, res) {
  const incident = await incidentService.createIncident(req.validated.body);
  res.status(201).location(`/api/incidents/${incident.id}`).json(incident);
}

export async function update(req, res) {
  const { params, body } = req.validated;
  res.json(await incidentService.updateIncident(params.id, body));
}

export async function changeStatus(req, res) {
  const { params, body } = req.validated;
  res.json(await incidentService.changeStatus(params.id, body));
}

export async function addNote(req, res) {
  const { params, body } = req.validated;
  res.status(201).json(await incidentService.addNote(params.id, body));
}

export async function remove(req, res) {
  await incidentService.deleteIncident(req.validated.params.id);
  res.status(204).end();
}
