import { Api } from '../contract/api';
import { story } from '../fixtures/story';
import { createMock } from './mock';
const mock = createMock(undefined, story);
export const api: Api = mock;
export const demoSignIn = mock.demoSignIn;
export const resetDemo = mock.resetDemo;

export const getDemoScenario = mock.getDemoScenario;
export const setDemoScenario = mock.setDemoScenario;
