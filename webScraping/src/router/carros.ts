import { Router } from 'express';
import { CarrosController } from '../controllers/carrosController';

const carrosRoutes = Router();
const controller = new CarrosController();

carrosRoutes.get('/carros', controller.buscarCarros);

export default carrosRoutes;