import { SheScholarDatabase } from '../server/db.js';
import { createSheScholarApp } from '../server/app.js';

const database = new SheScholarDatabase();
const app = createSheScholarApp(database);

export default app;
