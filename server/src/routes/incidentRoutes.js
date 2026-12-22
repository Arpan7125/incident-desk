import { Router } from 'express';
import * as controller from '../controllers/incidentController.js';
import { validate } from '../middleware/validate.js';
import {
  addNoteSchema,
  changeStatusSchema,
  createIncidentSchema,
  idParamsSchema,
  listQuerySchema,
  updateIncidentSchema,
} from '../validation/incidentSchemas.js';

export const incidentRoutes = Router();

incidentRoutes
  .route('/')
  .get(validate({ query: listQuerySchema }), controller.list)
  .post(validate({ body: createIncidentSchema }), controller.create);

incidentRoutes
  .route('/:id')
  .get(validate({ params: idParamsSchema }), controller.get)
  .patch(validate({ params: idParamsSchema, body: updateIncidentSchema }), controller.update)
  .delete(validate({ params: idParamsSchema }), controller.remove);

incidentRoutes.patch(
  '/:id/status',
  validate({ params: idParamsSchema, body: changeStatusSchema }),
  controller.changeStatus,
);

incidentRoutes.post(
  '/:id/notes',
  validate({ params: idParamsSchema, body: addNoteSchema }),
  controller.addNote,
);
