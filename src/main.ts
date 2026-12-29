import './style.css';
import { initTabs } from './ui/tabs';
import { mountChassisTab } from './ui/chassis';
import { mountTrainTab } from './ui/train';
import { mountLengthTab } from './ui/length';

initTabs();
mountChassisTab();
mountTrainTab();
mountLengthTab();
