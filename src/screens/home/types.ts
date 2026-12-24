import { Home } from '../../contract/api';
import { Patient, Task } from '../../contract/types';

export interface HomeData { home: Home; patient: Patient; parents: Patient[]; questions: Task[] }
