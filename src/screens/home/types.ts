import { Home } from '../../contract/api';
import { Patient, Task } from '../../contract/types';

export interface HomeData { scenario?: import('../../contract/operations').DemoScenario; home: Home; patient: Patient; parents: Patient[]; questions: Task[] }
