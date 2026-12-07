import { describeEmailStore, memoryStoreFactory } from '../../testing/storeSuite';

describeEmailStore('memory', memoryStoreFactory);
